<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

final class WebHeaders
{
    public function handle(Request $request, Closure $next)
    {
        $response = $next($request);
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'same-origin');
        $response->headers->set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");
        if ($request->is('api/*') || $request->path() === '/') {
            $response->headers->set('Cache-Control', 'private, no-store');
        }

        return $response;
    }
}
