<?php

use App\Http\Controllers\AccessController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\ImportController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\PhotoController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

foreach (['pid', 'rid', 'sid', 'ident'] as $name) {
    Route::pattern($name, '[a-f0-9]{32}');
}
Route::pattern('eventId', '[0-9]+');
Route::pattern('position', '[0-9]+');

Route::view('/', 'inventory');
Route::get('/healthz', function () {
    DB::selectOne('SELECT 1');

    return ['status' => 'ok'];
});

Route::prefix('api')->group(function () {
    Route::post('/login', [AccessController::class, 'login']);
    Route::post('/logout', [AccessController::class, 'logout']);

    Route::middleware('actor')->group(function () {
        Route::get('/me', [AccessController::class, 'me']);
        Route::get('/projects', [InventoryController::class, 'projects']);
        Route::prefix('projects/{pid}')->group(function () {
            Route::get('/state', [InventoryController::class, 'state']);
            Route::post('/records', [InventoryController::class, 'addRecord']);
            Route::patch('/records/{rid}', [InventoryController::class, 'updateRecord']);
            Route::post('/bulk', [InventoryController::class, 'bulk']);
            Route::get('/history', [InventoryController::class, 'history']);
            Route::get('/views', [InventoryController::class, 'views']);
            Route::post('/views', [InventoryController::class, 'saveView']);
            Route::delete('/views/{ident}', [InventoryController::class, 'deleteView']);
            Route::post('/photos', [PhotoController::class, 'direct']);
            Route::post('/loads', [PhotoController::class, 'start']);
            Route::post('/loads/{ident}/folder', [PhotoController::class, 'folder']);
            Route::post('/loads/{ident}/zip', [PhotoController::class, 'zip']);
            Route::post('/loads/{ident}/finish', [PhotoController::class, 'finish']);
            Route::get('/photos/{sid}/image', [PhotoController::class, 'image']);
            Route::post('/photos/{sid}/claim', [PhotoController::class, 'claim']);
            Route::patch('/photos/{sid}/review', [PhotoController::class, 'review']);
            Route::post('/scan', [PhotoController::class, 'scan']);
            Route::post('/exports', [ExportController::class, 'prepare']);
            Route::get('/exports/{ident}/file/{position}', [ExportController::class, 'file']);
            Route::get('/exports/{ident}/zip', [ExportController::class, 'zip']);
            Route::get('/export/faltantes', [ExportController::class, 'missing']);
        });
    });

    Route::middleware('actor:owner')->group(function () {
        Route::get('/modules', [InventoryController::class, 'modules']);
        Route::post('/projects', [InventoryController::class, 'create']);
        Route::prefix('projects/{pid}')->group(function () {
            Route::patch('/', [InventoryController::class, 'settings']);
            Route::patch('/schema', [InventoryController::class, 'schema']);
            Route::post('/history/{eventId}/undo', [InventoryController::class, 'undo']);
            Route::post('/imports', [ImportController::class, 'inspect']);
            Route::post('/imports/{ident}/preview', [ImportController::class, 'preview']);
            Route::post('/imports/{ident}/apply', [ImportController::class, 'apply']);
            Route::post('/imports/{ident}/revert', [ImportController::class, 'revert']);
            Route::get('/invites', [AccessController::class, 'invites']);
            Route::post('/invites', [AccessController::class, 'invite']);
            Route::delete('/invites/{ident}', [AccessController::class, 'revoke']);
        });
    });
});
