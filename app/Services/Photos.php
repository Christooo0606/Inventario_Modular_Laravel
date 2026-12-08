<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use ZipArchive;

final class Photos
{
    public function __construct(private PhotoReader $reader) {}

    public static function assertClaim(object $photo, array $actor): void
    {
        abort_if($photo->claim_id !== null && $photo->claim_id !== $actor['actor_id']
            && $photo->claim_until > time(), 409, "{$photo->claim_name} tiene abierta esta foto para revisión.");
    }

    public function store(string $pid, string $file, string $name, ?string $record, bool $keep, ?array $receipt = null): string
    {
        [$ext,$mime] = $this->reader->inspect($file, $name);
        $digest = hash_file('sha256', $file);
        abort_unless($digest, 422, 'No se pudo leer el archivo recibido.');
        $id = Inventory::id();
        $original = DataFiles::original(['id' => $id, 'ext' => $ext]);
        $thumb = DataFiles::thumbnail($id);
        $check = fn () => ! $keep && Inventory::table('photos', $pid)->where('digest', $digest)->exists();
        if ($check()) {
            $this->receipt($receipt, 'duplicates');

            return 'duplicates';
        }
        $saved = false;
        try {
            $this->reader->jpeg($file, $thumb, 320);
            abort_unless(copy($file, $original), 503, 'No se pudo guardar la foto.');
            $saved = DB::transaction(function () use ($check, $receipt, $id, $pid, $name, $ext, $mime, $digest, $record) {
                if ($check()) {
                    $this->receipt($receipt, 'duplicates');

                    return false;
                }
                $target = $record === null ? null : Inventory::get('records', $pid, $record);
                $serialMode = InventoryModules::usesSerial(Inventory::project($pid));
                $attached = ! $serialMode && $target !== null;
                $identifier = $attached ? (json_decode($target->data, true)['sn'] ?? '') : '';
                $state = $serialMode ? 'queued' : ($attached ? 'approved' : 'unassigned');
                DB::table('photos')->insert(['id' => $id, 'project_id' => $pid, 'original' => DataFiles::basename($name),
                    'origin_path' => DataFiles::origin($name), 'ext' => $ext, 'mime' => $mime, 'digest' => $digest,
                    'record_id' => $record, 'state' => $state, 'sn' => $identifier, 'sn_key' => Inventory::key($identifier),
                    'source' => $attached ? 'attachment' : '', 'created' => time(), 'updated' => time()]);
                $this->receipt($receipt, 'added');
                Inventory::touch($pid);

                return true;
            });
        } finally {
            if (! $saved) {
                foreach ([$original, $thumb] as $path) {
                    if (is_file($path)) {
                        unlink($path);
                    }
                }
            }
        }

        return $saved ? 'added' : 'duplicates';
    }

    public function receipt(?array $receipt, string $outcome, string $message = ''): void
    {
        if ($receipt) {
            DB::table('load_items')->insertOrIgnore(['load_id' => $receipt[0], 'position' => $receipt[1], 'outcome' => $outcome, 'message' => $message]);
        }
    }

    public function archive(string $pid, string $file, string $label, ?string $record, bool $keep, ?string $load = null): array
    {
        $archive = DataFiles::zip($file, 4 * DataFiles::MAX_ZIP, 30000);
        $result = ['added' => 0, 'duplicates' => 0, 'ignored' => 0, 'errors' => []];
        $prior = $load ? array_fill_keys(DB::table('load_items')->where('load_id', $load)->pluck('position')->all(), true) : [];
        try {
            for ($i = 0; $i < $archive->numFiles; $i++) {
                $entry = $archive->statIndex($i);
                $name = str_replace('\\', '/', $entry['name']);
                $receipt = $load ? [$load, $i] : null;
                if (isset($prior[$i]) || str_ends_with($name, '/')) {
                    continue;
                }
                if (! PhotoReader::compatible($name) || in_array('__MACOSX', explode('/', $name), true)) {
                    $this->receipt($receipt, 'ignored');
                    $result['ignored']++;

                    continue;
                }
                $temp = DataFiles::temp('.image');
                try {
                    abort_if($entry['size'] > DataFiles::MAX_PHOTO, 422, 'La foto supera 45 MB.');
                    $this->extract($archive, $i, $temp);
                    $result[$this->store($pid, $temp, $label.'/'.$name, $record, $keep, $receipt)]++;
                } catch (HttpExceptionInterface $error) {
                    if ($error->getStatusCode() !== 422) {
                        throw $error;
                    }
                    $message = DataFiles::basename($name).': '.$error->getMessage();
                    $this->receipt($receipt, 'error', $message);
                    if (count($result['errors']) < 30) {
                        $result['errors'][] = $message;
                    }
                } finally {
                    if (is_file($temp)) {
                        unlink($temp);
                    }
                }
            }

            return $result;
        } finally {
            $archive->close();
        }
    }

    private function extract(ZipArchive $archive, int $index, string $path): void
    {
        $input = $archive->getStreamIndex($index);
        abort_unless($input, 422, 'No se pudo abrir una imagen del ZIP.');
        $output = fopen($path, 'wb');
        if (! $output) {
            fclose($input);
            abort(503, 'No se pudo preparar el archivo temporal.');
        }
        try {
            $bytes = stream_copy_to_stream($input, $output, DataFiles::MAX_PHOTO + 1);
            abort_if(! $bytes || $bytes > DataFiles::MAX_PHOTO, 422, 'La imagen del ZIP no tiene un tamaño válido.');
        } finally {
            fclose($input);
            fclose($output);
        }
    }

    public function next(): bool
    {
        $photo = DB::transaction(function () {
            $row = DB::table('photos')->where('archived', 0)->where(function ($q) {
                $q->where('state', 'queued')->orWhere(fn ($q) => $q->where('state', 'processing')->where('updated', '<', time() - 120));
            })->orderBy('created')->first();
            if (! $row) {
                return null;
            }
            $next = Inventory::versioned('photos', $row, ['state' => 'processing']);
            Inventory::touch($row->project_id);

            return $next;
        });
        if (! $photo) {
            return false;
        }
        $pid = $photo->project_id;
        $error = '';
        try {
            $known = Inventory::table('records', $pid)->where('archived', 0)->where('sn_key', '<>', '')->pluck('sn_key')->all();
            $reading = $this->reader->scan(DataFiles::original($photo), $photo->original, $known);
        } catch (\Throwable $exception) {
            report($exception);
            $error = 'Falló la lectura. Reintenta o verifica el S/N en el visor.';
            $reading = ['state' => 'unreadable', 'source' => '', 'sn' => '', 'candidates' => [], 'serial_code' => false];
        }
        DB::transaction(function () use ($photo, $pid, $reading, $error) {
            $current = Inventory::table('photos', $pid)->where('id', $photo->id)->where('archived', 0)->first();
            if (! $current || $current->version !== $photo->version || $current->state !== 'processing') {
                return;
            }
            $state = $reading['state'];
            $target = $current->record_id;
            $sn = '';
            if ($state === 'suggested') {
                $matches = Inventory::matches($pid, $reading['sn']);
                if ($matches->isEmpty()) {
                    $state = 'unmatched';
                } elseif ($matches->count() > 1 || ($target !== null && $target !== $matches[0]->id)) {
                    $state = 'doubt';
                } elseif ($reading['serial_code'] && Inventory::project($pid)->auto_link && $current->claim_until <= time()) {
                    $target = $matches[0]->id;
                    $sn = $reading['sn'];
                    $state = 'approved';
                    Inventory::event($pid, 'Lector', 'vincular', 'photo', $photo->id, "Foto asociada por código de barras a {$sn}");
                }
            }
            Inventory::versioned('photos', $current, ['state' => $state, 'record_id' => $target, 'sn' => $sn, 'sn_key' => Inventory::key($sn),
                'proposed' => $reading['sn'], 'source' => $reading['source'], 'candidates' => Inventory::json($reading['candidates']), 'error' => $error]);
            Inventory::touch($pid);
        });

        return true;
    }
}
