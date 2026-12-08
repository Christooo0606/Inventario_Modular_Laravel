<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Normalizer;

final class Inventory
{
    public const COLUMNS = [
        ['id' => 'sn', 'name' => 'S/N', 'type' => 'text'],
        ['id' => 'model', 'name' => 'Modelo', 'type' => 'text'],
        ['id' => 'location', 'name' => 'Ubicación', 'type' => 'text'],
        ['id' => 'state', 'name' => 'Estado', 'type' => 'list', 'options' => ['En almacén', 'Asignada', 'En reparación', 'Baja']],
        ['id' => 'owner', 'name' => 'Responsable', 'type' => 'text'],
        ['id' => 'verified', 'name' => 'Última verificación', 'type' => 'date'],
    ];

    public const RECORD_FIELDS = ['data', 'sn_key', 'archived', 'version'];

    public const PHOTO_FIELDS = ['state', 'sn', 'sn_key', 'proposed', 'source', 'record_id', 'archived', 'version', 'error'];

    public static function id(): string
    {
        return bin2hex(random_bytes(16));
    }

    public static function json(mixed $value): string
    {
        return json_encode($value, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    public static function text(mixed $value, int $limit, string $label): string
    {
        abort_unless(is_string($value) && trim($value) !== '' && mb_strlen(trim($value)) <= $limit, 422,
            "{$label} debe contener entre 1 y {$limit} caracteres.");

        return trim($value);
    }

    public static function serial(mixed $value): string
    {
        abort_unless($value === null || is_string($value) || is_numeric($value), 422, 'Escribe un S/N válido.');
        $serial = trim(Normalizer::normalize((string) $value, Normalizer::FORM_KC) ?: (string) $value);
        abort_unless($serial === '' || (mb_strlen($serial) <= 96
            && preg_match('~^(?=.*[\pL\pN])[\pL\pN_./ -]+$~uD', $serial)), 422,
            'El S/N admite letras, números, guiones, puntos, barras y espacios.');

        return $serial;
    }

    public static function identifier(mixed $value, object $project): string
    {
        if (InventoryModules::usesSerial($project)) {
            return self::serial($value);
        }

        abort_unless($value === null || is_string($value) || is_numeric($value), 422, 'Captura un identificador válido.');
        $value = trim((string) $value);
        abort_if(mb_strlen($value) > 160 || preg_match('/[[:cntrl:]]/u', $value), 422,
            'El identificador admite hasta 160 caracteres en una línea.');

        return $value;
    }

    public static function key(?string $serial): string
    {
        return mb_strtoupper(trim(Normalizer::normalize($serial ?? '', Normalizer::FORM_KC) ?: ($serial ?? '')));
    }

    public static function heading(mixed $name): string
    {
        return preg_replace('/[^a-z0-9]/', '', strtolower(Str::ascii((string) $name)));
    }

    public static function table(string $table, string $pid)
    {
        return DB::table($table)->where('project_id', $pid);
    }

    public static function get(string $table, string $pid, string $id): object
    {
        $record = self::table($table, $pid)->where('id', $id)->where('archived', 0)->first();
        abort_unless($record, 404, $table === 'photos' ? 'La foto ya no está disponible.' : 'El registro ya no está disponible.');

        return $record;
    }

    public static function project(string $pid): object
    {
        $project = DB::table('projects')->where('id', $pid)->first();
        abort_unless($project, 404, 'El proyecto ya no está disponible.');

        return $project;
    }

    public static function showProject(object $project): array
    {
        return [...(array) $project, 'columns' => json_decode($project->columns, true),
            'module' => InventoryModules::describe($project->module_id)];
    }

    public static function showRecord(object $row): array
    {
        return [...(array) $row, 'data' => (object) json_decode($row->data, true)];
    }

    public static function showPhoto(object $photo): array
    {
        $item = (array) $photo;
        unset($item['digest']);
        $item['candidates'] = json_decode($photo->candidates, true);
        $item['origin_path'] = $photo->origin_path ?: $photo->original;

        return $item;
    }

    public static function columns(mixed $items): array
    {
        abort_unless(is_array($items) && array_is_list($items) && count($items) >= 1 && count($items) <= 200,
            422, 'El inventario admite entre 1 y 200 columnas.');
        $ids = $names = $result = [];
        foreach ($items as $column) {
            $id = $column['id'] ?? null;
            $name = self::text($column['name'] ?? null, 100, 'La columna');
            $type = $column['type'] ?? 'text';
            $key = self::heading($name);
            abort_unless(is_string($id) && preg_match('/^[a-zA-Z0-9_-]{1,60}$/D', $id)
                && ! isset($ids[$id]) && $key !== '' && ! isset($names[$key]), 422,
                'Usa nombres e identificadores de columna distintos.');
            abort_unless(in_array($type, ['text', 'number', 'date', 'list'], true)
                && ($id !== 'sn' || $type === 'text'), 422, 'La columna del identificador principal debe ser de texto.');
            $clean = compact('id', 'name', 'type');
            if ($type === 'list') {
                $options = $column['options'] ?? [];
                abort_unless(is_array($options) && count($options) >= 1 && count($options) <= 100, 422,
                    'Escribe entre 1 y 100 opciones.');
                $clean['options'] = array_values(array_unique(array_map(
                    fn ($option) => self::text($option, 120, 'La opción'), $options)));
            }
            $ids[$id] = $names[$key] = true;
            $result[] = $clean;
        }
        abort_unless(isset($ids['sn']), 422, 'El inventario requiere un identificador principal.');

        return $result;
    }

    public static function cells(mixed $data, object $project): array
    {
        abort_unless(is_array($data), 422, 'Envía los datos agrupados por columna.');
        $columns = array_column(json_decode($project->columns, true), null, 'id');
        foreach ($data as $id => &$value) {
            abort_unless(isset($columns[$id]), 409, 'La columna cambió. Actualiza el inventario.');
            $column = $columns[$id];
            if ($id === 'sn') {
                $value = self::identifier($value, $project);

                continue;
            }
            if ($value === null || $value === '') {
                $value = null;

                continue;
            }
            abort_unless(is_scalar($value) && mb_strlen((string) $value) <= 32767, 422, 'El contenido de la celda supera el formato admitido.');
            if ($column['type'] === 'number') {
                abort_unless(is_numeric($value) && is_finite((float) $value), 422, 'Captura un número válido.');
                $value = $value + 0;
            } elseif ($column['type'] === 'date') {
                abort_unless(is_string($value) && preg_match('/^([0-9]{4})-([0-9]{2})-([0-9]{2})(?:T.*)?$/D', $value, $match)
                    && checkdate((int) $match[2], (int) $match[3], (int) $match[1]), 422, 'Captura una fecha válida.');
            } elseif ($column['type'] === 'list') {
                abort_unless(in_array($value, $column['options'], true), 422, 'Elige una opción de la lista.');
            }
        }

        return $data;
    }

    public static function checkVersion(object $row, mixed $version): void
    {
        abort_unless(is_int($version) && $row->version === $version, 409,
            'Otro cambio se guardó primero. Actualiza la vista y revisa la versión actual.');
    }

    public static function touch(string $pid): void
    {
        DB::table('projects')->where('id', $pid)->increment('revision');
    }

    public static function event(string $pid, string $actor, string $action, string $entity, string $id,
        string $description, ?array $before = null, ?array $after = null): void
    {
        DB::table('events')->insert(['project_id' => $pid, 'actor' => $actor, 'action' => $action, 'entity' => $entity,
            'entity_id' => $id, 'description' => $description, 'before' => $before === null ? null : self::json($before),
            'after' => $after === null ? null : self::json($after), 'created' => time()]);
    }

    public static function snapshot(object $row, array $fields): array
    {
        return array_intersect_key((array) $row, array_flip($fields));
    }

    public static function addRecord(string $pid, array $data, ?string $actor = null): object
    {
        $id = self::id();
        DB::table('records')->insert(['id' => $id, 'project_id' => $pid, 'data' => self::json($data),
            'sn_key' => self::key($data['sn'] ?? ''), 'created' => time(), 'updated' => time()]);
        $row = self::get('records', $pid, $id);
        if ($actor !== null) {
            $after = self::snapshot($row, self::RECORD_FIELDS);
            self::event($pid, $actor, 'crear', 'record', $id, 'Registro '.($data['sn'] !== '' ? $data['sn'] : 'Sin identificador'),
                [...$after, 'archived' => 1], $after);
        }

        return $row;
    }

    public static function updateRecord(object $row, array $values, string $actor, string $action = 'editar', bool $archive = false): object
    {
        $old = json_decode($row->data, true);
        $new = array_replace($old, $values);
        if ($old === $new && ! $archive) {
            return $row;
        }
        $fields = ['data' => self::json($new), 'sn_key' => self::key($new['sn'] ?? ''), 'archived' => $archive ? 1 : $row->archived];
        $next = self::versioned('records', $row, $fields);
        self::event($row->project_id, $actor, $action, 'record', $row->id,
            'Registro '.($new['sn'] ?? $old['sn'] ?? 'Sin identificador'), self::snapshot($row, self::RECORD_FIELDS),
            self::snapshot($next, self::RECORD_FIELDS));

        return $next;
    }

    public static function versioned(string $table, object $previous, array $changes): object
    {
        $changes += ['updated' => time()];
        $changes['version'] = $previous->version + 1;
        abort_unless(DB::table($table)->where('id', $previous->id)->where('version', $previous->version)
            ->update($changes) === 1, 409, 'Otro cambio se guardó primero. Actualiza la vista.');

        return (object) [...(array) $previous, ...$changes];
    }

    public static function matches(string $pid, string $sn)
    {
        return self::table('records', $pid)->where('archived', 0)->where('sn_key', self::key($sn))->limit(201)->get();
    }

    public static function source(string $pid): ?object
    {
        return DB::table('excel_sources as s')->leftJoin('import_batches as b', 's.id', '=', 'b.id')
            ->where('s.project_id', $pid)->whereRaw('COALESCE(b.reverted,0)=0')->orderByRaw('s.rowid DESC')->first('s.*');
    }

    public function state(object $project): array
    {
        $pid = $project->id;
        $serialMode = InventoryModules::usesSerial($project);
        $records = $serials = [];
        foreach (self::table('records', $pid)->where('archived', 0)->orderByRaw('rowid')->get() as $row) {
            $records[$row->id] = [...self::showRecord($row), 'photo_status' => 'missing'];
            if ($serialMode && $row->sn_key !== '') {
                $serials[$row->sn_key][] = $row->id;
            }
        }
        $photos = [];
        foreach (self::table('photos', $pid)->where('archived', 0)->orderByRaw('rowid')->get() as $photo) {
            $target = $photo->record_id;
            $linked = isset($records[$target]) && (! $serialMode || ($photo->sn_key !== ''
                && $records[$target]['sn_key'] === $photo->sn_key));
            if ($serialMode && ! isset($records[$target]) && $photo->state !== 'approved') {
                $matches = $serials[self::key($photo->proposed)] ?? [];
                $target = count($matches) === 1 ? $matches[0] : null;
            }
            if (isset($records[$target])) {
                if ($photo->state === 'approved' && $linked) {
                    $records[$target]['photo_status'] = 'confirmed';
                } elseif ($records[$target]['photo_status'] === 'missing') {
                    $records[$target]['photo_status'] = 'pending';
                }
            }
            $photos[] = [...self::showPhoto($photo), 'linked' => $linked,
                'conflict' => $photo->record_id !== null && ! $linked, 'review_record_id' => isset($records[$target]) ? $target : null];
        }
        $source = self::source($pid);
        $last = $source ? self::table('import_batches', $pid)->where('id', $source->id)
            ->where('reverted', 0)->first(['id', 'name', 'created']) : null;

        return ['project' => self::showProject($project), 'records' => array_values($records), 'photos' => $photos,
            'source_excel' => $source ? ['id' => $source->id, 'name' => $source->name, 'sheet' => $source->sheet] : null,
            'last_import' => $last];
    }
}
