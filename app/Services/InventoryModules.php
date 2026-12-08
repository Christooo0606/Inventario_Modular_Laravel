<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

final class InventoryModules
{
    private const CUSTOM_COLUMNS = [
        ['id' => 'sn', 'name' => 'Identificador', 'type' => 'text'],
        ['id' => 'name', 'name' => 'Nombre', 'type' => 'text'],
        ['id' => 'location', 'name' => 'Ubicación', 'type' => 'text'],
        ['id' => 'owner', 'name' => 'Responsable', 'type' => 'text'],
        ['id' => 'notes', 'name' => 'Comentarios', 'type' => 'text'],
    ];

    public const SERIAL = 'terminales';

    public static function usesSerial(object $project): bool
    {
        return $project->module_id === self::SERIAL;
    }

    public static function catalog(): array
    {
        $modules = [];
        foreach (config('inventory_modules') as $id => $module) {
            $modules[] = self::summary($id, $module['name']);
        }

        return [...$modules, ...DB::table('inventory_modules')->orderBy('name')->get()
            ->map(fn ($row) => self::summary($row->id, $row->name))->all()];
    }

    public static function describe(string $id): array
    {
        $module = config('inventory_modules')[$id] ?? null;
        if ($module !== null) {
            return self::summary($id, $module['name']);
        }
        $custom = DB::table('inventory_modules')->where('id', $id)->first();
        abort_unless($custom, 422, 'Selecciona un módulo de inventario válido.');

        return self::summary($id, $custom->name);
    }

    private static function summary(string $id, string $name): array
    {
        return ['id' => $id, 'name' => $name, 'photo_mode' => $id === self::SERIAL ? 'serial' : 'attachment'];
    }

    public static function columns(string $id): array
    {
        return config('inventory_modules')[$id]['columns'] ?? self::CUSTOM_COLUMNS;
    }

    public static function create(mixed $label): array
    {
        $name = Inventory::text($label, 100, 'El nombre del módulo');
        $key = Inventory::heading($name);
        $names = array_map(fn ($module) => Inventory::heading($module['name']), self::catalog());
        abort_if($key === '' || in_array($key, $names, true), 422, 'Usa un nombre distinto para el módulo.');
        $id = Inventory::id();
        DB::table('inventory_modules')->insert(['id' => $id, 'name' => $name, 'name_key' => $key]);

        return self::summary($id, $name);
    }

    public static function detectSheet(string $sheet): ?string
    {
        $name = Inventory::heading($sheet);
        foreach (config('inventory_modules') as $id => $module) {
            if (in_array($name, $module['sheet_names'], true)) {
                return $id;
            }
        }

        return null;
    }

    public static function headings(object $project): array
    {
        $columns = array_column(json_decode($project->columns, true), 'name', 'id');
        $defaults = config('inventory_modules')[$project->module_id]['headings']
            ?? ['identificador', 'idactivo', 'codigo', 'sn', 'serie', 'nombre'];

        return array_values(array_unique([Inventory::heading($columns['sn'] ?? ''), ...$defaults]));
    }
}
