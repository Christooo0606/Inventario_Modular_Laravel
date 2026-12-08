<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\Inventory;
use App\Services\PhotoReader;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

final class AccessController
{
    public function me(Request $request, PhotoReader $reader): array
    {
        return [...$request->attributes->get('actor'), 'engines' => $reader->capabilities()];
    }

    public function login(Request $request, PhotoReader $reader): array
    {
        if ($request->hasAny(['username', 'password'])) {
            $key = 'inventario-login:'.$request->ip();
            abort_if(RateLimiter::tooManyAttempts($key, 8), 429, 'Demasiados intentos. Vuelve a intentarlo en unos minutos.');
            RateLimiter::hit($key, 120);
            $name = $request->input('username');
            $password = $request->input('password');
            abort_unless(is_string($name) && is_string($password) && strlen($name) <= 50 && strlen($password) <= 256,
                401, 'Usuario o contraseña incorrectos.');
            $owner = User::query()->first();
            $valid = $owner && Hash::check($password, $owner->password);
            abort_unless($valid && hash_equals($owner->username, strtolower(trim($name))), 401, 'Usuario o contraseña incorrectos.');
            $request->session()->invalidate();
            Auth::login($owner);
            $request->session()->put('credential_version', $owner->credential_version);
            RateLimiter::clear($key);
            $actor = ['actor_id' => 'owner', 'name' => $owner->name, 'role' => 'owner'];
        } else {
            $token = Inventory::text($request->input('key'), 128, 'La invitación');
            $invite = DB::table('invites')->where('digest', hash('sha256', $token))
                ->where('revoked', 0)->where('expires', '>', time())->first();
            abort_unless($invite, 401, 'La invitación es inválida o venció.');
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->put('reviewer', $invite->id);
            $actor = ['actor_id' => $invite->id, 'name' => $invite->name, 'role' => 'reviewer'];
        }
        $request->session()->regenerateToken();

        return [...$actor, 'engines' => $reader->capabilities()];
    }

    public function logout(Request $request): array
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return ['ok' => true];
    }

    public function invites(string $pid)
    {
        Inventory::project($pid);

        return Inventory::table('invites', $pid)->orderByDesc('created')->get(['id', 'name', 'expires', 'revoked', 'created']);
    }

    public function invite(Request $request, string $pid): array
    {
        Inventory::project($pid);
        $name = Inventory::text($request->input('name'), 80, 'El nombre del revisor');
        $days = $request->input('days', 7);
        abort_unless(is_int($days) && $days >= 1 && $days <= 90, 422, 'El enlace debe durar entre 1 y 90 días.');
        $key = rtrim(strtr(base64_encode(random_bytes(30)), '+/', '-_'), '=');
        $id = Inventory::id();
        $expires = time() + $days * 86400;
        DB::transaction(function () use ($pid, $id, $name, $key, $expires, $request) {
            DB::table('invites')->insert(['id' => $id, 'project_id' => $pid, 'name' => $name, 'digest' => hash('sha256', $key),
                'expires' => $expires, 'created' => time()]);
            Inventory::event($pid, $request->attributes->get('actor')['name'], 'invitar', 'project', $pid, "Acceso compartido con {$name}");
        });

        return compact('id', 'key', 'expires');
    }

    public function revoke(Request $request, string $pid, string $ident): array
    {
        DB::transaction(function () use ($pid, $ident, $request) {
            $invite = Inventory::table('invites', $pid)->where('id', $ident);
            abort_unless($invite->update(['revoked' => 1]), 404, 'La invitación ya no está disponible.');
            if (Inventory::table('photos', $pid)->where('claim_id', $ident)->update(
                ['claim_id' => null, 'claim_name' => null, 'claim_until' => null])) {
                Inventory::touch($pid);
            }
            Inventory::event($pid, $request->attributes->get('actor')['name'], 'revocar acceso', 'project', $pid, 'Acceso revocado');
        });

        return ['ok' => true];
    }
}
