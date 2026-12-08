<?php

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\File;
use ZipArchive;

final class DataFiles
{
    public const MB = 1048576;

    public const MAX_PHOTO = 45 * self::MB;

    public const MAX_ZIP = 2048 * self::MB;

    public static function path(string $relative): string
    {
        return rtrim(config('inventory.data'), DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$relative;
    }

    public static function directories(): void
    {
        foreach (['originales', 'miniaturas', 'importaciones', 'cargas', 'temporales', 'exportaciones', 'sesiones'] as $name) {
            File::ensureDirectoryExists(self::path($name), 0750);
        }
    }

    public static function name(string $name, string $fallback = 'archivo'): string
    {
        $safe = mb_substr(trim(str_replace(['<', '>', ':', '"', '/', '\\', '|', '?', '*'], '_',
            preg_replace('/[\x00-\x1f\x7f]/', '_', $name)), ' .'), 0, 140);
        if (preg_match('/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i', $safe)) {
            $safe = '_'.$safe;
        }

        return $safe !== '' ? $safe : $fallback;
    }

    public static function origin(string $path): string
    {
        $parts = array_filter(explode('/', str_replace('\\', '/', $path)), fn ($part) => ! in_array($part, ['', '.', '..'], true));
        $clean = implode('/', array_map(fn ($part) => self::name($part, 'foto'), $parts));

        return mb_substr($clean ?: 'foto', -1200);
    }

    public static function basename(string $path): string
    {
        return self::name(basename(str_replace('\\', '/', $path)), 'foto');
    }

    public static function original(object|array $photo): string
    {
        $photo = (array) $photo;

        return self::path("originales/{$photo['id']}{$photo['ext']}");
    }

    public static function thumbnail(string $id): string
    {
        return self::path("miniaturas/{$id}.jpg");
    }

    public static function workbook(string $id): string
    {
        return self::path("importaciones/{$id}.xlsx");
    }

    public static function temp(string $extension): string
    {
        return self::path('temporales/'.Inventory::id().$extension);
    }

    public static function zip(string $path, int $budget, int $entries): ZipArchive
    {
        $zip = new ZipArchive;
        abort_unless($zip->open($path, ZipArchive::RDONLY) === true, 422, 'El ZIP está dañado o no se puede abrir.');
        try {
            abort_if($zip->numFiles > $entries, 422, 'El ZIP supera el límite de archivos.');
            $total = 0;
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $info = $zip->statIndex($i);
                abort_unless($info && empty($info['encryption_method']), 422, 'El ZIP contiene un archivo inválido o protegido.');
                $total += $info['size'];
                abort_if($total > $budget, 422, 'El ZIP supera el tamaño permitido al descomprimir.');
            }

            return $zip;
        } catch (\Throwable $error) {
            $zip->close();
            throw $error;
        }
    }

    public static function lock(string $name, Closure $callback): mixed
    {
        $handle = fopen(self::path("cargas/{$name}.lock"), 'c');
        abort_unless($handle, 503, 'No se pudo reservar la carga en el servidor.');
        try {
            abort_unless(flock($handle, LOCK_EX), 503, 'No se pudo reservar la carga.');

            return $callback();
        } finally {
            fclose($handle);
        }
    }

    public static function size(string $path): int
    {
        clearstatcache(true, $path);

        return is_file($path) ? filesize($path) : 0;
    }
}
