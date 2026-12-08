<?php

namespace App\Services;

use PhpOffice\PhpSpreadsheet\Cell\Cell;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Exception;
use PhpOffice\PhpSpreadsheet\Reader\IReadFilter;
use PhpOffice\PhpSpreadsheet\Reader\Xlsx as Reader;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx as Writer;

final class Workbooks
{
    public const MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    private const EVIDENCE = ['confirmed' => 'Confirmada', 'pending' => 'Por revisar', 'missing' => 'Sin foto'];

    private function metadata(string $path): array
    {
        abort_if(DataFiles::size($path) > 50 * DataFiles::MB, 422, 'El Excel supera 50 MB.');
        $zip = DataFiles::zip($path, 200 * DataFiles::MB, 4000);
        $valid = $zip->locateName('xl/workbook.xml') !== false;
        $zip->close();
        abort_unless($valid, 422, 'Selecciona un libro de Excel .xlsx válido.');
        try {
            return (new Reader)->listWorksheetInfo($path);
        } catch (\PhpOffice\PhpSpreadsheet\Reader\Exception) {
            abort(422, 'El libro de Excel no se puede abrir.');
        }
    }

    private function read(string $path, ?array $sheets = null, ?array $rows = null): Spreadsheet
    {
        try {
            $reader = new Reader;
            $reader->setReadEmptyCells(false);
            if ($sheets !== null) {
                $reader->setLoadSheetsOnly($sheets);
            }
            if ($rows !== null) {
                $reader->setReadFilter(new class($rows[0], $rows[1]) implements IReadFilter
                {
                    public function __construct(private int $start, private int $end) {}

                    public function readCell(string $columnAddress, int $row, string $worksheetName = ''): bool
                    {
                        return $row >= $this->start && $row <= $this->end
                            && Coordinate::columnIndexFromString($columnAddress) <= 200;
                    }
                });
            }

            return $reader->load($path);
        } catch (Exception) {
            abort(422, 'El libro de Excel no se puede leer.');
        }
    }

    private function value(Cell $cell, bool $serial = false): mixed
    {
        $value = $cell->isFormula() ? $cell->getOldCalculatedValue() : $cell->getValue();
        if ($value === null) {
            return $serial ? '' : null;
        }
        if ($serial && is_numeric($value) && ! is_string($value)) {
            $format = $cell->getStyle()->getNumberFormat()->getFormatCode();
            $text = (string) $value;

            return preg_match('/^0+$/D', $format) ? str_pad($text, strlen($format), '0', STR_PAD_LEFT) : $text;
        }
        if (! $serial && is_numeric($value) && ! is_string($value) && Date::isDateTime($cell, $value)) {
            return Date::excelToDateTimeObject($value)->format('Y-m-d');
        }

        return $serial ? trim((string) $value) : (is_scalar($value) ? $value : (string) $value);
    }

    public function inspect(string $path, object $project): array
    {
        $metadata = array_slice($this->metadata($path), 0, 50);
        $headings = InventoryModules::headings($project);
        $book = $this->read($path, array_column($metadata, 'worksheetName'), [1, 18]);
        try {
            $inspection = [];
            foreach ($metadata as $info) {
                $name = $info['worksheetName'];
                $sheet = $book->getSheetByName($name);
                $columns = max(1, min(200, $info['totalColumns']));
                $header = 1;
                $serial = null;
                $best = PHP_INT_MAX;
                $module = InventoryModules::detectSheet($name);
                $rows = [];
                for ($line = 1; $line <= min(18, $info['totalRows']); $line++) {
                    $row = [];
                    for ($col = 1; $col <= $columns; $col++) {
                        $value = $this->value($sheet->getCell([$col, $line]));
                        $row[] = $value;
                        $priority = array_search(Inventory::heading($value), $headings, true);
                        if ($priority !== false && $priority < $best) {
                            $header = $line;
                            $serial = $col;
                            $best = $priority;
                        }
                    }
                    $rows[] = $row;
                }
                $inspection[] = [...compact('name', 'columns', 'rows', 'header', 'serial', 'module'), 'row_count' => $info['totalRows']];
            }

            return $inspection;
        } finally {
            $book->disconnectWorksheets();
        }
    }

    public function rows(string $path, string $id, string $name, int $header, int $serial): array
    {
        $metadata = array_column($this->metadata($path), null, 'worksheetName');
        $info = $metadata[$name] ?? null;
        abort_unless($info && $header >= 1 && $header <= min(100, $info['totalRows'])
            && $serial >= 1 && $serial <= $info['totalColumns'], 422, 'Revisa la hoja, fila de encabezados e identificador.');
        $width = $info['totalColumns'];
        $length = $info['totalRows'];
        abort_if($width > 200 || $length > 100000 || $width * $length > 2500000, 422, 'La hoja supera el tamaño admitido.');
        $columns = $rows = $kinds = $taken = [];
        $chunk = ($width * $length <= 150000) ? max(1, $length) : max(150, intdiv(150000, $width));
        for ($start = $header; $start <= $length; $start += $chunk) {
            $end = min($length, $start + $chunk - 1);
            $book = $this->read($path, [$name], [$start, $end]);
            try {
                $sheet = $book->getSheetByName($name);
                if (! $columns) {
                    for ($col = 1; $col <= $width; $col++) {
                        $label = mb_substr(trim((string) $this->value($sheet->getCell([$col, $header]))), 0, 94);
                        $label = Inventory::heading($label) !== '' ? $label : 'Columna '.Coordinate::stringFromColumnIndex($col);
                        $base = $label;
                        for ($counter = 2; isset($taken[Inventory::heading($label)]); $counter++) {
                            $label = $base." ({$counter})";
                        }
                        $taken[Inventory::heading($label)] = true;
                        $key = $col === $serial ? 'sn' : substr(hash('sha256', $id.'|'.$name.'|'.$col), 0, 32);
                        $columns[$col] = ['id' => $key, 'name' => $label, 'type' => 'text'];
                    }
                }
                for ($line = max($start, $header + 1); $line <= $end; $line++) {
                    $cells = [];
                    foreach ($columns as $index => $column) {
                        $cell = $sheet->getCell([$index, $line]);
                        $value = $this->value($cell, $index === $serial);
                        if ($value === null || $value === '') {
                            continue;
                        }
                        $cells[$column['id']] = $value;
                        $type = is_int($value) || is_float($value) ? 'number' : 'text';
                        $kinds[$index][$type] = true;
                    }
                    if ($cells) {
                        $rows[] = [$line, $cells + ['sn' => '']];
                    }
                }
            } finally {
                $book->disconnectWorksheets();
            }
        }
        foreach ($columns as $index => &$column) {
            if ($column['id'] !== 'sn' && array_keys($kinds[$index] ?? []) === ['number']) {
                $column['type'] = 'number';
            }
        }

        return [array_values($columns), $rows];
    }

    private function mark(Worksheet $sheet, array $cell): void
    {
        $sheet->getStyle($cell)->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FFC6EFCE');
    }

    private function write(Spreadsheet $book, string $path): void
    {
        try {
            $writer = new Writer($book);
            $writer->setPreCalculateFormulas(false);
            $writer->save($path);
        } finally {
            $book->disconnectWorksheets();
        }
    }

    private function row(Worksheet $sheet, int $number, array $values): void
    {
        foreach (array_values($values) as $index => $value) {
            if (is_string($value)) {
                $sheet->setCellValueExplicit([$index + 1, $number], $value, DataType::TYPE_STRING);
            } elseif ($value !== null) {
                $sheet->setCellValue([$index + 1, $number], $value);
            }
        }
    }

    private function header(Worksheet $sheet, array $values): void
    {
        $this->row($sheet, 1, $values);
        $range = 'A1:'.Coordinate::stringFromColumnIndex(count($values)).'1';
        $style = $sheet->getStyle($range);
        $style->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF183047');
        $style->getFont()->setBold(true)->getColor()->setARGB('FFFFFFFF');
        $sheet->freezePane('A2');
        foreach ($values as $index => $name) {
            $sheet->getColumnDimensionByColumn($index + 1)->setWidth(max(16, min(42, mb_strlen($name) + 5)));
        }
    }

    public function marked(string $path, object $source, array $records): void
    {
        $confirmed = array_column(array_filter($records, fn ($r) => $r['photo_status'] === 'confirmed'), 'sn_key', 'id');
        $original = DataFiles::workbook($source->id);
        abort_unless(is_file($original), 422, 'El Excel de origen ya no está disponible. Descarga el inventario actualizado.');
        $selected = array_filter(json_decode($source->row_map, true),
            fn ($tuple) => ($confirmed[$tuple[1]] ?? null) === $tuple[2]);
        if (! $selected) {
            abort_unless(copy($original, $path), 503, 'No se pudo preparar la descarga.');

            return;
        }
        $book = $this->read($original);
        $sheet = $book->getSheetByName($source->sheet);
        abort_unless($sheet, 422, 'La hoja original ya no está disponible.');
        foreach ($selected as [$row]) {
            $this->mark($sheet, [$source->serial_column, $row]);
        }
        $this->write($book, $path);
    }

    public function inventory(string $path, array $state, ?array $links = null): void
    {
        $book = new Spreadsheet;
        $sheet = $book->getActiveSheet()->setTitle('Inventario');
        $columns = $state['project']['columns'];
        $names = array_column($columns, 'name');
        $used = array_map([Inventory::class, 'heading'], $names);
        $evidence = 'Estado de evidencia';
        for ($i = 2; in_array(Inventory::heading($evidence), $used, true); $i++) {
            $evidence = "Estado de evidencia ({$i})";
        }
        $names[] = $evidence;
        if ($links !== null) {
            $names[] = 'Fotos';
        }
        $this->header($sheet, $names);
        foreach ($state['records'] as $index => $record) {
            $line = $index + 2;
            $data = (array) $record['data'];
            $values = [];
            foreach ($columns as $col => $column) {
                $value = $data[$column['id']] ?? null;
                $values[] = $column['id'] === 'sn' ? (string) $value : $value;
                if ($column['id'] === 'sn') {
                    $sheet->getStyle([$col + 1, $line])->getNumberFormat()->setFormatCode('@');
                    if ($record['photo_status'] === 'confirmed') {
                        $this->mark($sheet, [$col + 1, $line]);
                    }
                }
            }
            $values[] = self::EVIDENCE[$record['photo_status']];
            $targets = $links[$record['id']] ?? [];
            if ($targets) {
                $values[] = 'Ver foto ('.count($targets).')';
                $sheet->getCell([count($values), $line])->getHyperlink()->setUrl(
                    implode('/', array_map('rawurlencode', explode('/', $targets[0]))));
            }
            $this->row($sheet, $line, $values);
        }
        $sheet->setAutoFilter($sheet->calculateWorksheetDimension());
        $this->write($book, $path);
    }

    public function missing(string $path, array $state, string $column): void
    {
        $columns = array_column($state['project']['columns'], null, 'id');
        abort_if($column !== '' && (! isset($columns[$column]) || $column === 'sn'), 422, 'Elige una columna para agrupar los registros.');
        $label = $columns[$column]['name'] ?? 'Grupo';
        $book = new Spreadsheet;
        $summary = $book->getActiveSheet()->setTitle('Resumen');
        $details = $book->createSheet()->setTitle('Faltantes');
        $this->header($summary, [$label, 'Sin foto', 'Por revisar', 'Total']);
        $identity = $columns['sn']['name'] ?? 'Identificador';
        $this->header($details, [$label, $identity, 'Estado de evidencia']);
        $groups = [];
        foreach ($state['records'] as $record) {
            $status = $record['photo_status'];
            if ($status === 'confirmed') {
                continue;
            }
            $name = trim((string) ($record['data']->{$column} ?? '')) ?: ($column ? 'Sin grupo' : 'Todos los registros');
            $groups[$name][] = [(string) ($record['data']->sn ?? ''), $status];
        }
        $labels = array_keys($groups);
        natcasesort($labels);
        $at = $detail = 2;
        $allMissing = $allPending = 0;
        foreach ($labels as $name) {
            $entries = $groups[$name];
            $counts = array_count_values(array_column($entries, 1));
            $missing = $counts['missing'] ?? 0;
            $pending = $counts['pending'] ?? 0;
            $this->row($summary, $at++, [(string) $name, $missing, $pending, count($entries)]);
            foreach ($entries as [$serial,$status]) {
                $this->row($details, $detail++, [(string) $name, $serial, self::EVIDENCE[$status]]);
            }
            $allMissing += $missing;
            $allPending += $pending;
        }
        $this->row($summary, $at, ['Total general', $allMissing, $allPending, $allMissing + $allPending]);
        $details->setAutoFilter($details->calculateWorksheetDimension());
        $this->write($book, $path);
    }
}
