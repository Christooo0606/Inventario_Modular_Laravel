<?php

namespace App\Services;

use Symfony\Component\Process\Exception\RuntimeException;
use Symfony\Component\Process\ExecutableFinder;
use Symfony\Component\Process\Process;

final class PhotoReader
{
    private const FORMAT = [
        IMAGETYPE_JPEG => ['.jpg', 'image/jpeg'], IMAGETYPE_PNG => ['.png', 'image/png'],
        IMAGETYPE_WEBP => ['.webp', 'image/webp'], IMAGETYPE_BMP => ['.bmp', 'image/bmp'],
        IMAGETYPE_TIFF_II => ['.tiff', 'image/tiff'], IMAGETYPE_TIFF_MM => ['.tiff', 'image/tiff'],
    ];

    public static function compatible(string $path): bool
    {
        return in_array(strtolower(pathinfo($path, PATHINFO_EXTENSION)), ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'tif', 'tiff'], true);
    }

    private function available(string $engine): bool
    {
        $program = (string) config("inventory.{$engine}");

        return is_executable($program) || (new ExecutableFinder)->find($program) !== null;
    }

    public function capabilities(): array
    {
        return ['barcode' => $this->available('barcode'), 'ocr' => $this->available('ocr')];
    }

    public function inspect(string $path, string $name): array
    {
        abort_if(DataFiles::size($path) < 1 || DataFiles::size($path) > DataFiles::MAX_PHOTO, 422,
            'La imagen debe pesar hasta 45 MB.');
        $size = @getimagesize($path);
        abort_unless($size && isset(self::FORMAT[$size[2]]) && $size[0] * $size[1] <= 50000000,
            422, 'Formato de imagen inválido o resolución superior a 50 megapíxeles.');
        [$ext,$mime] = self::FORMAT[$size[2]];
        $received = '.'.strtolower(pathinfo($name, PATHINFO_EXTENSION));
        if (in_array([$ext, $received], [['.jpg', '.jpeg'], ['.tiff', '.tif']], true)) {
            $ext = $received;
        }

        return [$ext, $mime];
    }

    public function jpeg(string $input, string $output, int $pixels, int $rotation = 0): void
    {
        [, $mime] = $this->inspect($input, $input);
        $format = substr($mime, strlen('image/'));
        $command = [config('inventory.convert'), '-limit', 'memory', '128MiB', '-limit', 'map', '128MiB',
            '-limit', 'disk', '256MiB', $format.':'.$input.'[0]', '-auto-orient', '-resize', "{$pixels}x{$pixels}>"];
        if ($rotation) {
            array_push($command, '-rotate', (string) $rotation);
        }
        array_push($command, '-quality', '88', 'jpg:'.$output);
        $this->run($command, 12);
        abort_unless(DataFiles::size($output), 422, 'La imagen está dañada o el servidor no pudo convertirla.');
    }

    private function run(array $command, int $timeout): string
    {
        try {
            $process = new Process($command, null, ['OMP_THREAD_LIMIT' => '1', 'MAGICK_THREAD_LIMIT' => '1'], null, $timeout);
            $process->run();

            return $process->getOutput();
        } catch (RuntimeException) {
            return '';
        }
    }

    private function labelled(string $text, array $known): array
    {
        preg_match_all('~\b(?:S\s*[/.-]?\s*N|SERIAL(?:\s*(?:NUMBER|NO))?|N[ÚU]M(?:ERO)?\s*(?:DE\s*)?SERIE|SERIE)\b[\s:#=.]*([A-Z0-9][A-Z0-9._/-]{0,95})~iu',
            $text, $found);
        $values = $found[1];
        if (! $values) {
            preg_match_all('~[A-Z0-9][A-Z0-9._/-]{0,95}~i', $text, $tokens);
            $values = array_values(array_filter($tokens[0], fn ($item) => isset($known[Inventory::key($item)])));
        }

        return $values;
    }

    public function scan(string $path, string $name, array $serials): array
    {
        $known = array_fill_keys($serials, true);
        $found = [];
        $remember = function (string $value, string $source, string $detail, bool $serialCode = false) use (&$found, $known) {
            $value = trim($value, " \t\r\n.,'");
            $key = Inventory::key($value);
            if (! isset($known[$key]) && ! preg_match('~^(?=.*[0-9])[A-Z0-9][A-Z0-9._/-]{4,95}$~iD', $value)) {
                return;
            }
            $found[$key] ??= ['sn' => $value, 'source' => $source, 'detail' => $detail, 'serial_code' => $serialCode];
        };
        $engines = $this->capabilities();
        $temp = DataFiles::temp('.jpg');
        try {
            $this->jpeg($path, $temp, 2000);
            if ($engines['barcode']) {
                $pattern = '~^'.preg_quote($temp, '~').' (\S+) "(.*)"$~D';
                $output = $this->run([config('inventory.barcode'), '-1', $temp], 10);
                foreach (preg_split('/\r?\n/', $output) as $line) {
                    if (! preg_match($pattern, $line, $match)) {
                        continue;
                    }
                    $format = $match[1];
                    $value = json_decode('"'.$match[2].'"', true);
                    if (! is_string($value)) {
                        continue;
                    }
                    $code = in_array($format, ['Code128', 'Code39', 'Code93', 'ITF', 'Codabar'], true);
                    $explicit = $this->labelled($value, $known);
                    if ($explicit) {
                        foreach ($explicit as $serial) {
                            $remember($serial, 'barcode', $format, $code || $serial !== $value);
                        }
                    } elseif ($code || isset($known[Inventory::key($value)])) {
                        $remember($value, 'barcode', $format, $code);
                    }
                }
            }
            $exactCode = count($found) === 1 && reset($found)['serial_code'] && isset($known[array_key_first($found)]);
            if (! $exactCode && $engines['ocr']) {
                foreach ([0, 180, 90, 270] as $rotation) {
                    if ($rotation) {
                        $this->jpeg($path, $temp, 1800, $rotation);
                    }
                    $text = $this->run([config('inventory.ocr'), $temp, 'stdout', '--psm', '11', '-l', 'eng'], 10);
                    $values = $this->labelled($text, $known);
                    foreach ($values as $value) {
                        $remember($value, 'ocr', 'Texto de la etiqueta');
                    }
                    if ($values) {
                        break;
                    }
                }
            }
        } finally {
            if (is_file($temp)) {
                unlink($temp);
            }
        }
        if (! $found && $name !== '') {
            $stem = pathinfo($name, PATHINFO_FILENAME);
            $head = preg_split('/\s+/u', trim($stem), 2)[0];
            $candidate = isset($known[Inventory::key($head)]) ? $head : preg_replace('/_\d{2,3}$/D', '', $head);
            if (isset($known[Inventory::key($candidate)])) {
                $remember($candidate, 'filename', 'Nombre de archivo');
            }
        }
        $candidates = array_values($found);
        $top = $candidates[0] ?? null;

        return ['state' => count($candidates) > 1 ? 'doubt' : ($top ? 'suggested' : 'unreadable'),
            'sn' => $top['sn'] ?? '', 'source' => $top['source'] ?? '', 'serial_code' => $top['serial_code'] ?? false,
            'candidates' => $candidates];
    }
}
