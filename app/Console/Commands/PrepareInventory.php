<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\DataFiles;
use App\Services\Inventory;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

final class PrepareInventory extends Command
{
    protected $signature = 'inventario:preparar';

    protected $description = 'Prepara el almacenamiento del inventario y configura el acceso de administración';

    public function handle(): int
    {
        $username = strtolower(trim((string) config('inventory.username')));
        $password = (string) config('inventory.password');
        if (! preg_match('/^[a-z0-9][a-z0-9._-]{0,49}$/D', $username)
            || strlen($password) < 15 || strlen($password) > 256 || trim($password) === '') {
            $this->error('Define TERMINALES_ADMIN_USUARIO y una TERMINALES_ADMIN_CONTRASENA de 15 a 256 caracteres.');

            return self::FAILURE;
        }
        if (! config('app.key')) {
            $this->error('Configura APP_KEY antes de preparar el inventario.');

            return self::FAILURE;
        }
        DataFiles::directories();
        $path = config('database.connections.sqlite.database');
        if ($path !== ':memory:' && ! is_file($path) && ! touch($path)) {
            $this->error('No se pudo crear la base de datos en la carpeta de inventario.');

            return self::FAILURE;
        }
        if ($this->call('migrate', ['--force' => true]) !== self::SUCCESS) {
            return self::FAILURE;
        }
        DB::transaction(function () use ($username, $password) {
            $user = User::query()->first();
            if (! $user || $user->username !== $username || ! Hash::check($password, $user->password)) {
                $user ??= new User;
                $user->fill(['username' => $username, 'name' => 'Administrador', 'password' => Hash::make($password),
                    'credential_version' => Inventory::id()])->save();
            }
        });

        return self::SUCCESS;
    }
}
