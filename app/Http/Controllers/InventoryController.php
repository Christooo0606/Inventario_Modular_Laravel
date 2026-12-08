<?php

namespace App\Http\Controllers;

use App\Services\DataFiles;
use App\Services\Inventory;
use App\Services\InventoryModules;
use App\Services\Photos;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class InventoryController
{
    private function actor(Request $request): array
    {
        return $request->attributes->get('actor');
    }

    public function projects(Request $request)
    {
        $actor = $this->actor($request);

        return DB::table('projects')->when($actor['role'] === 'reviewer', fn ($q) => $q->where('id', $actor['project_id']))
            ->orderBy('demo')->orderByRaw('rowid DESC')->get()->map(fn ($row) => Inventory::showProject($row));
    }

    public function modules(): array
    {
        return InventoryModules::catalog();
    }

    public function create(Request $request)
    {
        $name = Inventory::text($request->input('name'), 100, 'El nombre del inventario');
        $selection = $request->input('module_id');
        abort_unless($selection === null || is_string($selection), 422, 'Selecciona un módulo.');
        $id = Inventory::id();
        DB::transaction(function () use ($id, $name, $request, $selection) {
            $module = $selection === 'nuevo'
                ? InventoryModules::create($request->input('module_name'))
                : InventoryModules::describe($selection ?? InventoryModules::SERIAL);
            $columns = $selection === null ? Inventory::COLUMNS : InventoryModules::columns($module['id']);
            DB::table('projects')->insert(['id' => $id, 'name' => $name, 'columns' => Inventory::json($columns),
                'module_id' => $module['id'], 'folder' => $module['photo_mode'] === 'serial' ? 'inventario Q4' : 'Evidencia',
                'auto_link' => (int) ($module['photo_mode'] === 'serial'), 'created' => time()]);
            Inventory::event($id, $this->actor($request)['name'], 'crear', 'project', $id, 'Inventario creado');
        });

        return response()->json(compact('id'), 201);
    }

    public function state(Request $request, string $pid, Inventory $inventory): array
    {
        return DB::transaction(function () use ($request, $pid, $inventory) {
            $project = Inventory::project($pid);
            if ($request->integer('since') === $project->revision) {
                return ['unchanged' => true, 'revision' => $project->revision];
            }

            return $inventory->state($project);
        });
    }

    public function settings(Request $request, string $pid): array
    {
        $name = Inventory::text($request->input('name'), 100, 'El nombre del proyecto');
        $folder = DataFiles::name(Inventory::text($request->input('folder'), 100, 'La carpeta'), 'inventario Q4');
        abort_if(in_array(mb_strtolower($folder), ['por revisar', 'sin registro'], true), 422, 'Elige otro nombre de carpeta.');
        DB::transaction(function () use ($request, $pid, $name, $folder) {
            $project = Inventory::project($pid);
            $expected = $request->input('before', []);
            foreach (['name', 'folder', 'auto_link'] as $key) {
                abort_if(($expected[$key] ?? null) !== $project->{$key}, 409, 'El proyecto recibió cambios. Abre los ajustes de nuevo.');
            }
            DB::table('projects')->where('id', $pid)->update(['name' => $name, 'folder' => $folder, 'auto_link' => InventoryModules::usesSerial($project) && $request->boolean('auto_link')]);
            Inventory::event($pid, $this->actor($request)['name'], 'configurar', 'project', $pid, 'Ajustes del proyecto');
            Inventory::touch($pid);
        });

        return ['ok' => true];
    }

    public function schema(Request $request, string $pid): array
    {
        $columns = Inventory::columns($request->input('columns'));
        DB::transaction(function () use ($request, $pid, $columns) {
            $project = Inventory::project($pid);
            abort_unless($project->schema_version === $request->input('version'), 409, 'Las columnas cambiaron. Vuelve a abrir el editor.');
            if (json_decode($project->columns, true) === $columns) {
                return;
            }
            DB::table('projects')->where('id', $pid)->update(['columns' => Inventory::json($columns),
                'schema_version' => $project->schema_version + 1]);
            Inventory::event($pid, $this->actor($request)['name'], 'organizar', 'schema', $pid, 'Estructura de columnas',
                ['columns' => json_decode($project->columns, true)], ['columns' => $columns, 'version' => $project->schema_version + 1]);
            Inventory::touch($pid);
        });

        return ['ok' => true];
    }

    public function addRecord(Request $request, string $pid)
    {
        $record = DB::transaction(function () use ($request, $pid) {
            $cells = Inventory::cells($request->input('data'), Inventory::project($pid));
            abort_if(empty($cells['sn']) && ($cells['sn'] ?? '') !== '0', 422, 'Captura el identificador principal del registro.');
            $row = Inventory::addRecord($pid, $cells, $this->actor($request)['name']);
            Inventory::touch($pid);

            return Inventory::showRecord($row);
        });

        return response()->json($record, 201);
    }

    public function updateRecord(Request $request, string $pid, string $rid): array
    {
        return DB::transaction(function () use ($request, $pid, $rid) {
            $row = Inventory::get('records', $pid, $rid);
            Inventory::checkVersion($row, $request->input('version'));
            $cells = Inventory::cells($request->input('data', []), Inventory::project($pid));
            $archive = $request->input('archive') === true;
            $next = Inventory::updateRecord($row, $cells, $this->actor($request)['name'], $archive ? 'archivar' : 'editar', $archive);
            if ($next->version !== $row->version) {
                Inventory::touch($pid);
            }

            return Inventory::showRecord($next);
        });
    }

    public function bulk(Request $request, string $pid): array
    {
        $items = $request->input('records');
        $column = $request->input('column');
        abort_unless(is_array($items) && count($items) >= 1 && count($items) <= 500 && is_string($column) && $column !== 'sn',
            422, 'Selecciona entre 1 y 500 registros y una columna distinta de la clave principal.');

        return DB::transaction(function () use ($request, $pid, $items, $column) {
            $delta = Inventory::cells([$column => $request->input('value')], Inventory::project($pid));
            $rows = [];
            foreach ($items as $item) {
                abort_unless(is_string($item['id'] ?? null), 422, 'Selecciona una terminal válida.');
                $row = Inventory::get('records', $pid, $item['id']);
                Inventory::checkVersion($row, $item['version'] ?? null);
                $rows[$row->id] = $row;
            }
            foreach ($rows as $row) {
                Inventory::updateRecord($row, $delta, $this->actor($request)['name'], 'editar en lote');
            }
            Inventory::touch($pid);

            return ['count' => count($rows)];
        });
    }

    public function history(Request $request, string $pid)
    {
        Inventory::project($pid);

        return Inventory::table('events', $pid)->where('id', '<', $request->integer('before', PHP_INT_MAX))
            ->orderByDesc('id')->limit(100)->get()->map(function ($entry) {
                $entry->can_undo = (bool) ($entry->before && $entry->after && ! $entry->undone);
                $entry->before = json_decode($entry->before ?? 'null', true);
                $entry->after = json_decode($entry->after ?? 'null', true);

                return $entry;
            });
    }

    public function undo(Request $request, string $pid, int $eventId): array
    {
        DB::transaction(function () use ($request, $pid, $eventId) {
            $project = Inventory::project($pid);
            $event = Inventory::table('events', $pid)->where('id', $eventId)->first();
            abort_unless($event && $event->before && $event->after && ! $event->undone, 404, 'El cambio ya no está disponible.');
            $before = json_decode($event->before, true);
            $after = json_decode($event->after, true);
            if ($event->entity === 'schema') {
                abort_unless($project->schema_version === $after['version'], 409, 'Las columnas cambiaron después de esta edición.');
                DB::table('projects')->where('id', $pid)->update(['columns' => Inventory::json($before['columns']),
                    'schema_version' => $project->schema_version + 1]);
            } else {
                $photo = $event->entity === 'photo';
                abort_unless($photo || $event->entity === 'record', 422, 'Este cambio no se puede deshacer.');
                $table = $photo ? 'photos' : 'records';
                $row = Inventory::table($table, $pid)->where('id', $event->entity_id)->first();
                abort_unless($row && $row->version === $after['version'], 409, 'El registro recibió cambios posteriores.');
                if ($photo) {
                    Photos::assertClaim($row, $this->actor($request));
                    if (($before['state'] ?? '') === 'processing') {
                        $before['state'] = 'queued';
                    }
                }
                $allowed = $photo ? Inventory::PHOTO_FIELDS : Inventory::RECORD_FIELDS;
                Inventory::versioned($table, $row, array_intersect_key($before, array_flip($allowed)));
            }
            Inventory::table('events', $pid)->where('id', $eventId)->update(['undone' => 1]);
            Inventory::event($pid, $this->actor($request)['name'], 'deshacer', $event->entity, $event->entity_id, $event->description);
            Inventory::touch($pid);
        });

        return ['ok' => true];
    }

    public function views(Request $request, string $pid)
    {
        Inventory::project($pid);

        return Inventory::table('views', $pid)->where('actor_id', $this->actor($request)['actor_id'])->orderByRaw('rowid')
            ->get(['id', 'name', 'settings'])->map(function ($view) {
                $view->settings = json_decode($view->settings);

                return $view;
            });
    }

    public function saveView(Request $request, string $pid): array
    {
        Inventory::project($pid);
        $settings = $request->input('settings');
        abort_unless(is_array($settings) && strlen(Inventory::json($settings)) <= 24000, 422, 'La vista supera el formato admitido.');
        $id = Inventory::id();
        DB::table('views')->insert(['id' => $id, 'project_id' => $pid, 'actor_id' => $this->actor($request)['actor_id'],
            'name' => Inventory::text($request->input('name'), 80, 'El nombre de la vista'), 'settings' => Inventory::json($settings)]);

        return ['id' => $id];
    }

    public function deleteView(Request $request, string $pid, string $ident): array
    {
        Inventory::table('views', $pid)->where('actor_id', $this->actor($request)['actor_id'])->where('id', $ident)->delete();

        return ['ok' => true];
    }
}
