<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('proposals', function (Blueprint $table): void {
            $table->foreignId('user_id')->nullable()->index()->after('id')->constrained()->cascadeOnDelete();
        });

        $ownerId = DB::table('users')->orderBy('id')->value('id');
        if ($ownerId === null && DB::table('proposals')->exists()) {
            $ownerId = DB::table('users')->insertGetId([
                'name' => 'Usuario semilla de migración',
                'email' => 'migration-owner@example.invalid',
                'password' => bcrypt(bin2hex(random_bytes(32))),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        if ($ownerId !== null) {
            DB::table('proposals')->whereNull('user_id')->update(['user_id' => (int) $ownerId]);
        }

        Schema::table('proposals', function (Blueprint $table): void {
            $table->foreignId('user_id')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('proposals', function (Blueprint $table): void {
            $table->dropForeign(['user_id']);
            $table->dropColumn('user_id');
        });
    }
};
