<?php

namespace App\Http\Controllers;

use App\Services\DataFiles;
use App\Services\Inventory;
use App\Services\Workbooks;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

final class ImportController
{
    public function __construct(private readonly Workbooks $books) {}

    public function inspect(Request $request, string $pid): array
    {
        $project = Inventory::project($pid);
        $file = $request->file('file');
        abort_unless($file instanceof UploadedFile && $file->isValid()
            && strtolower($file->getClientOriginalExtension()) === 'xlsx', 422, 'Selecciona un archivo .xlsx.');
        $id = Inventory::id();
        $name = DataFiles::basename($file->getClientOriginalName());
        $sheets = $this->books->inspect($file->getPathname(), $project);
        $file->move(dirname(DataFiles::workbook($id)), basename(DataFiles::workbook($id)));
        try {
            DB::table('imports')->insert(['id' => $id, 'project_id' => $pid, 'actor_id' => $request->attributes->get('actor')['actor_id'],
                'name' => $name, 'created' => time()]);
        } catch (\Throwable $error) {
            unlink(DataFiles::workbook($id));
            throw $error;
        }

        return compact('id', 'name', 'sheets');
    }

    private function input(Request $request, string $pid, string $ident): array
    {
        $file = Inventory::table('imports', $pid)->where('id', $ident)
            ->where('actor_id', $request->attributes->get('actor')['actor_id'])->first();
        abort_unless($file && is_file(DataFiles::workbook($ident)), 404, 'La importación ya no está disponible.');
        $sheet = $request->input('sheet');
        $header = $request->input('header');
        $serial = $request->input('serial');
        $mode = $request->input('mode');
        abort_unless(is_string($sheet) && is_int($header) && is_int($serial) && in_array($mode, ['append', 'upsert'], true),
            422, 'Revisa la hoja, el identificador y el modo de importación.');

        return [$file, [$sheet, $header, $serial, $mode],
            ...$this->books->rows(DataFiles::workbook($ident), $ident, $sheet, $header, $serial)];
    }

    private function plan(object $project, string $ident, array $selection, array $incoming, array $rows): array
    {
        $pid = $project->id;
        $existing = Inventory::table('records', $pid)->where('archived', 0)->orderByRaw('rowid')->get();
        $bySerial = $existing->groupBy('sn_key');
        $empty = ! Inventory::table('records', $pid)->exists();
        $previousColumns = json_decode($project->columns, true);
        [$schema, $mapping] = $this->mapColumns($previousColumns, $incoming, $empty);
        $schema = $this->listValues($schema, $mapping, $rows);
        $byId = array_column($schema, null, 'id');
        Inventory::columns($schema);
        $totals = [];
        foreach ($rows as [, $cells]) {
            $key = Inventory::key($cells['sn']);
            $totals[$key] = ($totals[$key] ?? 0) + 1;
        }
        $upsert = $selection[3] === 'upsert';
        $report = ['added' => 0, 'updated' => 0, 'unchanged' => 0, 'ambiguous' => 0, 'missing' => 0, 'duplicates' => 0, 'issues' => []];
        $changes = [];
        foreach ($rows as [$number,$cells]) {
            $serial = $cells['sn'];
            $key = Inventory::key($serial);
            $matches = $key !== '' ? ($bySerial[$key] ?? collect()) : collect();
            $duplicate = $key !== '' && ($totals[$key] > 1 || $matches->count() > 1 || (! $upsert && $matches->isNotEmpty()));
            if ($key === '' || $duplicate) {
                $report[$duplicate ? 'duplicates' : 'missing']++;
                $report['issues'][] = ['row' => $number, 'sn' => $serial, 'reason' => $duplicate ? 'duplicado' : 'vacío'];
            }
            if ($upsert && $duplicate) {
                $report['ambiguous']++;

                continue;
            }
            $record = $upsert ? $matches->first() : null;
            $data = [];
            foreach ($cells as $key => $value) {
                $target = $mapping[$key];
                $data[$target] = $byId[$target]['type'] === 'list' ? trim((string) $value) : $value;
            }
            $before = $record ? json_decode($record->data, true) : [];
            $changed = ! $record || array_replace($before, $data) !== $before;
            $report[! $record ? 'added' : ($changed ? 'updated' : 'unchanged')]++;
            $changes[] = [$number, $record, $data, $changed];
        }
        $version = $existing->map(fn ($record) => [$record->id, $record->version])->all();
        $oldIds = array_column($previousColumns, 'id');
        $report['token'] = hash('sha256', Inventory::json([$ident, $selection, $project->schema_version, $version]));
        $report['columns'] = array_values(array_column(array_filter($schema, fn ($c) => ! in_array($c['id'], $oldIds, true)), 'name'));

        return [$report, $schema, $changes];
    }

    private function mapColumns(array $previous, array $incoming, bool $empty): array
    {
        $schema = $empty ? [] : $previous;
        $templates = $labels = $mapping = $used = [];
        foreach ($previous as $column) {
            $name = Inventory::heading($column['name']);
            $templates[$name] = $column;
            if (! $empty) {
                $labels[$name] = $column['id'];
                $used[$column['id']] = true;
            }
        }

        foreach ($incoming as $column) {
            $id = $column['id'];
            $name = Inventory::heading($column['name']);
            if ($id === 'sn' && ! $empty) {
                $mapping[$id] = $id;

                continue;
            }

            $target = $templates[$name] ?? null;
            if ($id === 'sn' && ($target['id'] ?? null) === 'sn') {
                $column['name'] = $target['name'];
            }
            if ($id !== 'sn' && $target && $target['id'] !== 'sn') {
                $mapping[$id] = $target['id'];
                if ($empty) {
                    $schema[] = $target;
                    $labels[$name] = $target['id'];
                    $used[$target['id']] = true;
                }

                continue;
            }

            if (isset($labels[$name])) {
                $base = mb_substr($column['name'], 0, 84).' (importado)';
                $column['name'] = $base;
                for ($number = 2; isset($labels[Inventory::heading($column['name'])]); $number++) {
                    $column['name'] = $base." ({$number})";
                }
            }
            $mapping[$id] = $id;
            $labels[Inventory::heading($column['name'])] = $id;
            $schema[] = $column;
            $used[$id] = true;
        }

        if ($empty && $previous !== Inventory::COLUMNS) {
            foreach ($previous as $column) {
                if (! isset($used[$column['id']]) && ! isset($labels[Inventory::heading($column['name'])])) {
                    $schema[] = $column;
                }
            }
        }

        return [$schema, $mapping];
    }

    private function listValues(array $schema, array $mapping, array $rows): array
    {
        $lists = [];
        foreach ($schema as $index => $column) {
            if ($column['type'] === 'list') {
                $lists[$column['id']] = $index;
            }
        }

        foreach ($rows as [, $cells]) {
            foreach ($cells as $key => $value) {
                $index = $lists[$mapping[$key]] ?? null;
                $value = trim((string) $value);
                if ($index !== null && $value !== '' && mb_strlen($value) <= 120
                    && count($schema[$index]['options']) < 100 && ! in_array($value, $schema[$index]['options'], true)) {
                    $schema[$index]['options'][] = $value;
                }
            }
        }

        return $schema;
    }

    public function preview(Request $request, string $pid, string $ident): array
    {
        [, $selection, $columns, $rows] = $this->input($request, $pid, $ident);

        return DB::transaction(fn () => $this->plan(Inventory::project($pid), $ident, $selection, $columns, $rows)[0]);
    }

    public function apply(Request $request, string $pid, string $ident): array
    {
        [$file,$selection,$columns,$rows] = $this->input($request, $pid, $ident);

        return DB::transaction(function () use ($request, $pid, $ident, $file, $selection, $columns, $rows) {
            $project = Inventory::project($pid);
            [$report,$schema,$changes] = $this->plan($project, $ident, $selection, $columns, $rows);
            abort_unless($request->input('preview_token') === $report['token'], 409, 'Revisa el impacto de la importación antes de aplicarla.');
            abort_unless(Inventory::table('imports', $pid)->where('id', $ident)->delete() === 1, 409, 'Esta importación ya se aplicó.');
            $actor = $request->attributes->get('actor')['name'];
            $encoded = Inventory::json($schema);
            if ($encoded !== $project->columns) {
                DB::table('projects')->where('id', $pid)->update(['columns' => $encoded,
                    'schema_version' => $project->schema_version + 1]);
            }
            $map = $history = $imported = [];
            foreach ($changes as [$line,$current,$cells,$changed]) {
                $row = $current ?? Inventory::addRecord($pid, $cells);
                if ($current && $changed) {
                    $row = Inventory::updateRecord($current, $cells, $actor, 'importar fila');
                }
                if ($changed) {
                    $history[] = [$row->id, $current ? Inventory::snapshot($current, Inventory::RECORD_FIELDS) : null,
                        Inventory::snapshot($row, Inventory::RECORD_FIELDS)];
                }
                if ($row->sn_key !== '') {
                    $map[] = [$line, $row->id, $row->sn_key];
                    $imported[$row->sn_key] = true;
                }
            }
            DB::table('excel_sources')->insert(['id' => $ident, 'project_id' => $pid, 'name' => $file->name, 'sheet' => $selection[0],
                'serial_column' => $selection[2], 'row_map' => Inventory::json($map)]);
            DB::table('import_batches')->insert(['id' => $ident, 'project_id' => $pid, 'name' => $file->name,
                'before_columns' => $project->columns, 'after_columns' => $encoded, 'records' => Inventory::json($history), 'created' => time()]);
            foreach (Inventory::table('photos', $pid)->where('state', 'unmatched')->where('archived', 0)->get() as $photo) {
                if (isset($imported[Inventory::key($photo->proposed)]) && $photo->claim_until <= time()) {
                    Inventory::versioned('photos', $photo, ['state' => 'queued']);
                }
            }
            Inventory::event($pid, $actor, 'importar', 'project', $pid,
                "{$file->name} · {$report['added']} agregadas, {$report['updated']} actualizadas, {$report['ambiguous']} omitidas");
            Inventory::touch($pid);

            return array_intersect_key($report, array_flip(['added', 'updated', 'unchanged', 'ambiguous', 'missing']));
        });
    }

    public function revert(Request $request, string $pid, string $ident): array
    {
        return DB::transaction(function () use ($request, $pid, $ident) {
            $project = Inventory::project($pid);
            abort_unless(Inventory::source($pid)?->id === $ident, 409, 'Elige la importación más reciente.');
            $batch = Inventory::table('import_batches', $pid)->where('id', $ident)->where('reverted', 0)->first();
            abort_unless($batch, 409, 'Esta importación no tiene un historial que se pueda revertir.');
            $rows = Inventory::table('records', $pid)->get()->keyBy('id');
            $history = json_decode($batch->records, true);
            $new = $changed = [];
            foreach ($history as [$id,$before,$after]) {
                $row = $rows[$id] ?? null;
                abort_unless($row && $row->data === $after['data'] && $row->sn_key === $after['sn_key']
                    && $row->archived === $after['archived'], 409, 'Una terminal tiene ediciones posteriores. La importación sigue aplicada.');
                $changed[$id] = true;
                if ($before === null) {
                    $new[$id] = true;
                }
            }
            foreach (Inventory::table('photos', $pid)->where('archived', 0)->whereNotNull('record_id')->pluck('record_id') as $target) {
                abort_if(isset($new[$target]), 409, 'Hay fotos vinculadas a terminales agregadas en la importación.');
            }
            if ($batch->before_columns !== $batch->after_columns) {
                abort_unless($project->columns === $batch->after_columns, 409, 'Las columnas cambiaron después de importar.');
                $prior = array_column(json_decode($batch->before_columns, true), 'id');
                $added = array_diff(array_column(json_decode($batch->after_columns, true), 'id'), $prior);
                foreach ($rows as $row) {
                    if (! $row->archived && ! isset($changed[$row->id])) {
                        abort_if(array_intersect($added, array_keys(json_decode($row->data, true))), 409, 'Otras terminales usan columnas de esta carga.');
                    }
                }
                DB::table('projects')->where('id', $pid)->update(['columns' => $batch->before_columns,
                    'schema_version' => $project->schema_version + 1]);
            }
            foreach ($history as [$id,$before,$after]) {
                Inventory::versioned('records', $rows[$id], $before ?? [...$after, 'archived' => 1]);
            }
            Inventory::table('import_batches', $pid)->where('id', $ident)->update(['reverted' => 1]);
            Inventory::event($pid, $request->attributes->get('actor')['name'], 'revertir importación', 'project', $pid, $batch->name);
            Inventory::touch($pid);

            return ['removed' => count($new), 'restored' => count($history) - count($new)];
        });
    }
}
