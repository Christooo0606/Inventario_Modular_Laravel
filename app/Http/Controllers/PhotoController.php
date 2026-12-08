<?php

namespace App\Http\Controllers;

use App\Services\DataFiles;
use App\Services\Inventory;
use App\Services\InventoryModules;
use App\Services\PhotoReader;
use App\Services\Photos;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

final class PhotoController
{
    public function __construct(private readonly Photos $photos, private readonly PhotoReader $reader) {}

    private function actor(Request $request): array
    {
        return $request->attributes->get('actor');
    }

    private function recordId(Request $request, string $pid): ?string
    {
        $id = $request->input('record_id');
        if ($id === null) {
            return null;
        }
        abort_unless(is_string($id), 422, 'Selecciona una terminal válida.');

        return Inventory::get('records', $pid, $id)->id;
    }

    private function upload(mixed $file): UploadedFile
    {
        abort_unless($file instanceof UploadedFile && $file->isValid(), 422, 'El archivo no se recibió completo.');

        return $file;
    }

    private function batch(Request $request): array
    {
        $files = $request->file('files', []);
        $files = is_array($files) ? $files : [$files];
        abort_unless(count($files) >= 1 && count($files) <= 500, 422, 'Selecciona imágenes o un ZIP.');

        return $files;
    }

    public function direct(Request $request, string $pid): array
    {
        Inventory::project($pid);
        $record = $this->recordId($request, $pid);
        $keep = $request->boolean('keep_duplicates');
        $result = ['added' => 0, 'duplicates' => 0, 'ignored' => 0, 'errors' => []];
        foreach ($this->batch($request) as $file) {
            $name = $file?->getClientOriginalPath() ?? 'foto';
            try {
                $file = $this->upload($file);
                if (str_ends_with(strtolower($name), '.zip')) {
                    $part = $this->photos->archive($pid, $file->getPathname(), DataFiles::basename($name), $record, $keep);
                    foreach (['added', 'duplicates', 'ignored'] as $key) {
                        $result[$key] += $part[$key];
                    }
                    $result['errors'] = array_slice([...$result['errors'], ...$part['errors']], 0, 30);
                } else {
                    $result[$this->photos->store($pid, $file->getPathname(), $name, $record, $keep)]++;
                }
            } catch (HttpExceptionInterface $error) {
                if ($error->getStatusCode() !== 422) {
                    throw $error;
                }
                if (count($result['errors']) < 30) {
                    $result['errors'][] = DataFiles::basename($name).': '.$error->getMessage();
                }
            }
        }
        if ($result['added']) {
            Inventory::event($pid, $this->actor($request)['name'], 'cargar', 'project', $pid, "{$result['added']} fotos agregadas");
        }

        return $result;
    }

    private function progress(object $load): array
    {
        $items = DB::table('load_items')->where('load_id', $load->id)->orderBy('position')->get();
        $result = ['added' => 0, 'duplicates' => 0, 'ignored' => $load->ignored, 'errors' => []];
        foreach ($items as $item) {
            if ($item->outcome === 'error') {
                if (count($result['errors']) < 30) {
                    $result['errors'][] = $item->message;
                }
            } else {
                $result[$item->outcome]++;
            }
        }

        return ['id' => $load->id, 'done' => (bool) $load->finished, 'processed' => $items->count(),
            'positions' => $load->kind === 'folder' ? $items->pluck('position')->all() : [],
            'bytes' => $load->kind === 'zip' && $load->finished ? $load->total : DataFiles::size(DataFiles::path("cargas/{$load->id}.part")),
            'result' => $result];
    }

    public function start(Request $request, string $pid): array
    {
        Inventory::project($pid);
        $kind = $request->input('kind');
        $signature = $request->input('signature');
        $total = $request->input('total');
        $ignored = $request->input('ignored', 0);
        abort_unless(in_array($kind, ['folder', 'zip'], true) && is_string($signature) && preg_match('/^[a-f0-9]{64}$/D', $signature)
            && is_int($total) && $total >= 1 && $total <= ($kind === 'zip' ? DataFiles::MAX_ZIP : 100000)
            && is_int($ignored) && $ignored >= 0 && $ignored <= 100000, 422, 'Vuelve a elegir una carpeta o un ZIP de hasta 2 GB.');
        $selection = ['project_id' => $pid, 'actor_id' => $this->actor($request)['actor_id'], 'signature' => $signature, 'kind' => $kind,
            'total' => $total, 'record_id' => $this->recordId($request, $pid), 'keep_duplicates' => $request->boolean('keep_duplicates')];
        $load = DB::transaction(function () use ($request, $selection, $ignored) {
            $existing = DB::table('loads')->where($selection)->orderByRaw('rowid DESC')->first();
            if ($existing && (! $existing->finished || ! $request->boolean('new'))) {
                return $existing;
            }
            $id = Inventory::id();
            DB::table('loads')->insert([...$selection, 'id' => $id, 'name' => Inventory::text($request->input('name'), 240, 'La carga'),
                'ignored' => $ignored, 'created' => time()]);

            return DB::table('loads')->where('id', $id)->first();
        });

        return $this->progress($load);
    }

    private function load(Request $request, string $pid, string $ident): object
    {
        $load = Inventory::table('loads', $pid)->where('actor_id', $this->actor($request)['actor_id'])->where('id', $ident)->first();
        abort_unless($load, 404, 'La carga ya no está disponible.');

        return $load;
    }

    public function folder(Request $request, string $pid, string $ident): array
    {
        $this->load($request, $pid, $ident);

        return DataFiles::lock($ident, function () use ($request, $pid, $ident) {
            $load = $this->load($request, $pid, $ident);
            abort_unless($load->kind === 'folder', 422, 'Las fotos no corresponden a esta carga.');
            if ($load->finished) {
                return $this->progress($load);
            }
            $positions = json_decode($request->string('positions')->toString(), true);
            $files = $this->batch($request);
            abort_unless(is_array($positions) && array_is_list($positions) && count($positions) === count($files), 422, 'Las fotos no corresponden a la carpeta.');
            $prior = array_fill_keys(DB::table('load_items')->where('load_id', $ident)->pluck('position')->all(), true);
            foreach ($positions as $index => $position) {
                abort_unless(is_int($position) && $position >= 0 && $position < $load->total, 422, 'La posición de la foto no es válida.');
                if (isset($prior[$position])) {
                    continue;
                }
                $receipt = [$ident, $position];
                try {
                    $file = $this->upload($files[$index]);
                    abort_unless(PhotoReader::compatible($file->getClientOriginalPath()), 422, 'Formato de imagen incompatible.');
                    $this->photos->store($pid, $file->getPathname(), $file->getClientOriginalPath(), $load->record_id, (bool) $load->keep_duplicates, $receipt);
                } catch (HttpExceptionInterface $error) {
                    if ($error->getStatusCode() !== 422) {
                        throw $error;
                    }
                    $name = DataFiles::basename($files[$index]?->getClientOriginalPath() ?? 'foto');
                    $this->photos->receipt($receipt, 'error', $name.': '.$error->getMessage());
                }
                $prior[$position] = true;
            }

            return $this->progress($load);
        });
    }

    public function zip(Request $request, string $pid, string $ident): array
    {
        $this->load($request, $pid, $ident);
        $file = $this->upload($request->file('file'));
        $offset = $request->integer('offset', -1);
        $bytes = $file->getSize();

        return DataFiles::lock($ident, function () use ($request, $pid, $ident, $offset, $file, $bytes) {
            $load = $this->load($request, $pid, $ident);
            abort_unless($load->kind === 'zip' && $offset >= 0 && $bytes > 0 && $bytes <= 8 * DataFiles::MB
                && $offset + $bytes <= $load->total, 422, 'El fragmento no corresponde al ZIP.');
            if ($load->finished) {
                return ['bytes' => $load->total];
            }
            $path = DataFiles::path("cargas/{$ident}.part");
            $size = DataFiles::size($path);
            if ($offset !== $size) {
                return ['bytes' => $size];
            }
            $data = file_get_contents($file->getPathname());
            $written = file_put_contents($path, $data, FILE_APPEND);
            if ($written !== $bytes) {
                $handle = fopen($path, 'c');
                if ($handle) {
                    ftruncate($handle, $size);
                    fclose($handle);
                }
                abort(503, 'No se pudo guardar el fragmento. La carga se puede reanudar.');
            }

            return ['bytes' => $size + $bytes];
        });
    }

    public function finish(Request $request, string $pid, string $ident): array
    {
        $this->load($request, $pid, $ident);

        return DataFiles::lock($ident, function () use ($request, $pid, $ident) {
            $load = $this->load($request, $pid, $ident);
            $path = DataFiles::path("cargas/{$ident}.part");
            if ($load->finished) {
                return $this->progress($load);
            }
            if ($load->kind === 'zip') {
                abort_unless(DataFiles::size($path) === $load->total, 409, 'Aún faltan datos del ZIP. Selecciónalo otra vez.');
                $this->photos->archive($pid, $path, $load->name, $load->record_id, (bool) $load->keep_duplicates, $ident);
            } else {
                abort_unless(DB::table('load_items')->where('load_id', $ident)->count() === $load->total, 409, 'Aún faltan fotos de la carpeta.');
            }
            DB::transaction(function () use ($request, $pid, $ident, $load) {
                DB::table('loads')->where('id', $ident)->update(['finished' => 1]);
                Inventory::event($pid, $this->actor($request)['name'], 'cargar', 'project', $pid, $load->name);
            });
            if (is_file($path)) {
                unlink($path);
            }
            $load->finished = 1;

            return $this->progress($load);
        });
    }

    public function image(Request $request, string $pid, string $sid)
    {
        $photo = Inventory::get('photos', $pid, $sid);
        $thumb = $request->boolean('thumb');
        $path = $thumb ? DataFiles::thumbnail($sid) : DataFiles::original($photo);
        abort_unless(is_file($path), 404, 'La imagen ya no está disponible.');
        if (! $thumb && $photo->mime === 'image/tiff') {
            $jpeg = DataFiles::temp('.jpg');
            $this->reader->jpeg($path, $jpeg, 2800);

            return response()->file($jpeg, ['Content-Type' => 'image/jpeg'])->deleteFileAfterSend(true);
        }

        return response()->file($path, ['Content-Type' => $thumb ? 'image/jpeg' : $photo->mime]);
    }

    public function scan(Request $request, string $pid): array
    {
        abort_unless(InventoryModules::usesSerial(Inventory::project($pid)), 422, 'La lectura de S/N está disponible en Terminales.');
        $file = $this->upload($request->file('file'));
        $this->reader->inspect($file->getPathname(), $file->getClientOriginalName());
        $known = Inventory::table('records', $pid)->where('archived', 0)->where('sn_key', '<>', '')->pluck('sn_key')->all();

        return $this->reader->scan($file->getPathname(), '', $known);
    }

    public function claim(Request $request, string $pid, string $sid): array
    {
        $actor = $this->actor($request);
        DB::transaction(function () use ($request, $pid, $sid, $actor) {
            $photo = Inventory::get('photos', $pid, $sid);
            $release = $request->input('release') === true;
            if ($release && $photo->claim_id !== $actor['actor_id']) {
                return;
            }
            Photos::assertClaim($photo, $actor);
            Inventory::table('photos', $pid)->where('id', $sid)->update([
                'claim_id' => $release ? null : $actor['actor_id'], 'claim_name' => $release ? null : $actor['name'],
                'claim_until' => $release ? null : time() + 120]);
            if ($release || $photo->claim_id !== $actor['actor_id'] || $photo->claim_until < time() + 40) {
                Inventory::touch($pid);
            }
        });

        return ['ok' => true];
    }

    public function review(Request $request, string $pid, string $sid): array
    {
        return DB::transaction(function () use ($request, $pid, $sid) {
            $actor = $this->actor($request);
            $photo = Inventory::get('photos', $pid, $sid);
            Inventory::checkVersion($photo, $request->input('version'));
            Photos::assertClaim($photo, $actor);
            $action = $request->input('action');
            $serialMode = InventoryModules::usesSerial(Inventory::project($pid));
            abort_if($action === 'retry' && ! $serialMode, 422, 'Elige un registro para vincular la foto.');
            $changes = match ($action) {
                'approve' => $serialMode ? $this->approve($request, $photo, $actor) : $this->attach($request, $pid),
                'doubt' => ['state' => 'doubt', 'sn' => '', 'sn_key' => '', 'error' => '',
                    'proposed' => $serialMode ? (Inventory::serial($request->input('sn')) ?: $photo->proposed) : ''],
                'retry' => ['state' => 'queued', 'sn' => '', 'sn_key' => '', 'error' => ''],
                'archive' => ['archived' => 1],
                default => abort(422, 'Selecciona una acción de revisión válida.'),
            };
            $next = Inventory::versioned('photos', $photo, [...$changes, 'claim_id' => null, 'claim_name' => null, 'claim_until' => null]);
            $label = ['approve' => 'confirmar', 'doubt' => 'marcar dudosa', 'retry' => 'reintentar', 'archive' => 'archivar'][$action];
            Inventory::event($pid, $actor['name'], $label, 'photo', $sid, 'Foto '.$photo->original,
                Inventory::snapshot($photo, Inventory::PHOTO_FIELDS), Inventory::snapshot($next, Inventory::PHOTO_FIELDS));
            Inventory::touch($pid);

            return Inventory::showPhoto($next);
        });
    }

    private function attach(Request $request, string $pid): array
    {
        $id = $request->input('record_id');
        abort_unless(is_string($id) && $id !== '', 422, 'Selecciona el registro de la foto.');
        $target = Inventory::get('records', $pid, $id);
        $identifier = json_decode($target->data, true)['sn'] ?? '';

        return ['state' => 'approved', 'sn' => $identifier, 'sn_key' => $target->sn_key,
            'record_id' => $target->id, 'error' => '', 'source' => 'attachment'];
    }

    private function approve(Request $request, object $photo, array $actor): array
    {
        $sn = Inventory::serial($request->input('sn'));
        abort_if($sn === '', 422, 'Escribe el S/N de la etiqueta.');
        $pid = $photo->project_id;
        $matches = Inventory::matches($pid, $sn);
        $selected = $request->input('record_id');
        if ($request->input('create_row') === true) {
            abort_if($matches->isNotEmpty(), 409, 'Ya existe una terminal con ese S/N.');
            $id = Inventory::addRecord($pid, ['sn' => $sn], $actor['name'])->id;
        } elseif ($request->input('unlinked') === true) {
            $id = null;
        } elseif (is_string($selected) && $selected !== '') {
            $match = Inventory::get('records', $pid, $selected);
            abort_unless($match->sn_key === Inventory::key($sn), 422, 'La foto y la terminal deben tener el mismo S/N.');
            $id = $match->id;
        } else {
            abort_if($matches->count() > 1, 422, 'Selecciona la fila correcta para este S/N duplicado.');
            $id = $matches->first()?->id;
        }

        return ['state' => 'approved', 'sn' => $sn, 'sn_key' => Inventory::key($sn), 'record_id' => $id, 'error' => '',
            'source' => $photo->proposed === $sn ? ($photo->source ?: 'manual') : 'manual'];
    }
}
