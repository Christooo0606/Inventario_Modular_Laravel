<?php

use App\Http\Middleware\IdentifyActor;
use App\Http\Middleware\WebHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', health: '/up')
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [WebHeaders::class]);
        $middleware->alias(['actor' => IdentifyActor::class]);
        $middleware->trimStrings(except: [fn (Request $request) => $request->is('api/*')]);
        $middleware->convertEmptyStringsToNull(except: [fn (Request $request) => $request->is('api/*')]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn (Request $request) => $request->is('api/*') || $request->expectsJson());
        $exceptions->render(function (HttpExceptionInterface $error, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }
            $status = $error->getStatusCode();
            $message = $status === 419 ? 'La sesión venció. Recarga la página y vuelve a entrar.' : $error->getMessage();

            return response()->json(['detail' => $message ?: 'La acción no está disponible.'], $status, $error->getHeaders());
        });
    })->create();
