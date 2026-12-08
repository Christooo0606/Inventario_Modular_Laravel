<?php

namespace App\Http\Controllers;

use App\Services\DataFiles;
use App\Services\Inventory;
use App\Services\Workbooks;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use ZipArchive;

final class ExportController
{
    public function __construct(private readonly Workbooks $books, private readonly Inventory $inventory) {}

    private function members(array $state, string $scope, mixed $ids): array
    {
        abort_unless(in_array($scope, ['confirmed', 'all', 'selected'], true), 422, 'Elige las fotos que quieres exportar.');
        $selected = [];
        if ($scope === 'selected') {
            abort_unless(is_array($ids) && count($ids) >= 1 && count($ids) <= 30000, 422, 'Selecciona al menos una foto.');
            foreach ($ids as $id) {
                abort_unless(is_string($id) && preg_match('/^[a-f0-9]{32}$/D', $id), 422, 'Selecciona fotos válidas.');
                $selected[$id] = true;
            }
        }
        $records = array_column($state['records'], null, 'id');
        $members = $links = $used = [];
        foreach ($state['photos'] as $photo) {
            $linked = $photo['state'] === 'approved' && $photo['linked'];
            if (($scope === 'selected' && ! isset($selected[$photo['id']])) || ($scope === 'confirmed' && ! $linked)) {
                continue;
            }
            $folder = $linked ? $state['project']['folder'] : ($photo['state'] === 'approved' && ! $photo['record_id']
                ? 'Sin registro' : 'Por revisar');
            $stem = $linked ? (string) $records[$photo['record_id']]['data']->sn
                : ($folder === 'Sin registro' ? $photo['sn'] : pathinfo($photo['original'], PATHINFO_FILENAME));
            $path = DataFiles::name($folder, 'inventario Q4').'/'.DataFiles::name($stem, 'foto');
            $name = $path.$photo['ext'];
            for ($n = 2; isset($used[mb_strtolower($name)]); $n++) {
                $name = $path.'_'.str_pad((string) $n, 2, '0', STR_PAD_LEFT).$photo['ext'];
            }
            $used[mb_strtolower($name)] = true;
            abort_unless(is_file(DataFiles::original($photo)), 422, 'Falta el archivo de una foto de esta selección.');
            $members[] = ['name' => $name, 'id' => $photo['id'], 'ext' => $photo['ext'], 'mime' => $photo['mime']];
            if ($linked) {
                $links[$photo['record_id']][] = $name;
            }
        }
        abort_unless($members && ($scope !== 'selected' || count($members) === count($selected)), 422, 'No hay fotos disponibles en esta selección.');

        return [$members, $links];
    }

    private function directory(string $id): string
    {
        return DataFiles::path('exportaciones/'.$id);
    }

    public function prepare(Request $request, string $pid): array
    {
        $content = $request->input('content');
        $book = $request->input('workbook', 'inventory');
        abort_unless(in_array($content, ['excel', 'photos', 'both'], true) && in_array($book, ['inventory', 'marked'], true), 422,
            'Elige Excel, fotos o Excel y fotos.');
        [$state,$source] = DB::transaction(fn () => [$this->inventory->state(Inventory::project($pid)), Inventory::source($pid)]);
        [$members,$links] = $content !== 'excel' ? $this->members($state, $request->input('scope', 'confirmed'), $request->input('photo_ids')) : [[], []];
        $name = DataFiles::name($state['project']['name'].'_'.['excel' => 'Excel', 'photos' => 'Fotos', 'both' => 'Excel_y_fotos'][$content]);
        $id = Inventory::id();
        $directory = $this->directory($id);
        foreach (glob(DataFiles::path('exportaciones/*'), GLOB_ONLYDIR) ?: [] as $old) {
            if (preg_match('/^[a-f0-9]{32}$/D', basename($old)) && ! is_link($old) && filemtime($old) < time() - 86400) {
                File::deleteDirectory($old);
            }
        }
        File::ensureDirectoryExists($directory, 0750);
        try {
            if ($content !== 'photos') {
                $path = $directory.'/libro.xlsx';
                if ($book === 'marked') {
                    abort_unless($source, 422, 'Importa un Excel para obtener la copia marcada.');
                    $this->books->marked($path, $source, $state['records']);
                    $title = DataFiles::name(pathinfo($source->name, PATHINFO_FILENAME)).'_marcado';
                } else {
                    $this->books->inventory($path, $state, $content === 'both' ? $links : null);
                    $title = $content === 'both' ? 'Inventario' : DataFiles::name($state['project']['name']);
                }
                $folders = array_map(fn ($item) => mb_strtolower(explode('/', $item['name'])[0]), $members);
                $filename = $title.'.xlsx';
                for ($n = 2; in_array(mb_strtolower($filename), $folders, true); $n++) {
                    $filename = $title."_{$n}.xlsx";
                }
                array_unshift($members, ['name' => $filename, 'mime' => Workbooks::MIME]);
            }
            $manifest = ['project' => $pid, 'actor' => $request->attributes->get('actor')['actor_id'], 'expires' => time() + 86400,
                'name' => $name, 'members' => $members];
            abort_unless(file_put_contents($directory.'/manifest.json', Inventory::json($manifest)) !== false, 503, 'No se pudo preparar la descarga.');

            return ['id' => $id, 'name' => $name, 'files' => array_column($members, 'name')];
        } catch (\Throwable $error) {
            File::deleteDirectory($directory);
            throw $error;
        }
    }

    private function manifest(Request $request, string $pid, string $ident): array
    {
        $path = $this->directory($ident).'/manifest.json';
        $manifest = is_file($path) ? json_decode(file_get_contents($path), true) : null;
        abort_unless($manifest && $manifest['project'] === $pid
            && $manifest['actor'] === $request->attributes->get('actor')['actor_id'] && $manifest['expires'] > time(),
            404, 'La exportación ya no está disponible.');

        return $manifest;
    }

    private function path(string $ident, array $member): string
    {
        $path = isset($member['id']) ? DataFiles::original($member) : $this->directory($ident).'/libro.xlsx';
        abort_unless(is_file($path), 404, 'Este archivo ya no está disponible.');

        return $path;
    }

    public function file(Request $request, string $pid, string $ident, int $position)
    {
        $member = $this->manifest($request, $pid, $ident)['members'][$position] ?? null;
        abort_unless($member, 404, 'El archivo ya no está disponible.');

        return response()->download($this->path($ident, $member), basename($member['name']), ['Content-Type' => $member['mime']]);
    }

    public function zip(Request $request, string $pid, string $ident)
    {
        $manifest = $this->manifest($request, $pid, $ident);
        $path = DataFiles::temp('.zip');
        $zip = new ZipArchive;
        abort_unless($zip->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE) === true, 503, 'No se pudo preparar el ZIP.');
        try {
            foreach ($manifest['members'] as $member) {
                abort_unless($zip->addFile($this->path($ident, $member), $member['name']), 503, 'No se pudo añadir un archivo al ZIP.');
            }
            abort_unless($zip->close(), 503, 'No se pudo cerrar el ZIP.');
        } catch (\Throwable $error) {
            if (is_file($path)) {
                unlink($path);
            }
            throw $error;
        }

        return response()->download($path, $manifest['name'].'.zip', ['Content-Type' => 'application/zip'])->deleteFileAfterSend(true);
    }

    public function missing(Request $request, string $pid)
    {
        $state = DB::transaction(fn () => $this->inventory->state(Inventory::project($pid)));
        $path = DataFiles::temp('.xlsx');
        $this->books->missing($path,$state,$request->string('column')->toString());

        return response()->download($path,DataFiles::name($state['project']['name']).'_faltantes.xlsx',
            ['Content-Type' => Workbooks::MIME])->deleteFileAfterSend(true);
    }
}
