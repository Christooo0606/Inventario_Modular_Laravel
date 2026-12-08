<?php

namespace App\Console\Commands;

use App\Services\Photos;
use Illuminate\Console\Command;

final class ReadPhotos extends Command
{
    protected $signature = 'inventario:leer {--once : Procesa una foto y termina}';

    protected $description = 'Procesa las fotos pendientes de leer';

    public function handle(Photos $photos): int
    {
        $stopping = false;
        if (function_exists('pcntl_async_signals')) {
            pcntl_async_signals(true);
            foreach ([SIGTERM, SIGINT] as $signal) {
                pcntl_signal($signal, function () use (&$stopping) {
                    $stopping = true;
                });
            }
        }
        do {
            $worked = $photos->next();
            if ($this->option('once')) {
                break;
            }
            if (! $worked) {
                usleep(500000);
            }
        } while (! $stopping);

        return self::SUCCESS;
    }
}
