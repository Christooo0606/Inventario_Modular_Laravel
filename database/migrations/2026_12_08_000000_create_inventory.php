<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(file_get_contents(database_path('schema/inventario.sql')));
        if (! Schema::hasColumn('photos', 'origin_path')) {
            Schema::table('photos', fn (Blueprint $table) => $table->string('origin_path')->default(''));
        }
    }

    public function down(): void
    {
        foreach (['views', 'load_items', 'loads', 'import_batches', 'excel_sources', 'imports', 'events', 'photos', 'records', 'invites', 'projects'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
