<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class IdentifyActor
{
    public function handle(Request $request, Closure $next, ?string $required = null)
    {
        $user = $request->user();
        $inviteId = $request->session()->get('reviewer');
        $actor = null;
        if ($user && $user->credential_version === $request->session()->get('credential_version')) {
            $actor = ['actor_id' => 'owner', 'name' => $user->name, 'role' => 'owner'];
        } elseif (is_string($inviteId)) {
            $invite = DB::table('invites')->where('id', $inviteId)->where('revoked', 0)->where('expires', '>', time())->first();
            if ($invite) {
                $actor = ['actor_id' => $invite->id, 'name' => $invite->name, 'role' => 'reviewer', 'project_id' => $invite->project_id];
            }
        }
        abort_unless($actor, 401, 'Inicia sesión o abre una invitación vigente.');
        abort_if($required === 'owner' && $actor['role'] !== 'owner', 403, 'Esta acción requiere acceso de administración.');
        abort_if($request->route('pid') && $actor['role'] === 'reviewer'
            && $actor['project_id'] !== $request->route('pid'), 404, 'El proyecto ya no está disponible.');
        $request->attributes->set('actor', $actor);

        return $next($request);
    }
}
