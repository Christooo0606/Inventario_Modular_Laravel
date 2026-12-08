<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_modules', function (Blueprint $table) {
            $table->string('id', 32)->primary();
            $table->string('name', 100);
            $table->string('name_key', 100)->unique();
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->string('module_id', 32)->default('terminales')->index();
        });
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropIndex(['module_id']);
            $table->dropColumn('module_id');
        });
        Schema::dropIfExists('inventory_modules');
    }
};
