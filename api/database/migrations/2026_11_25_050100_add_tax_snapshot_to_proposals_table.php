<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('proposals', function (Blueprint $table): void {
            $table->string('document_type')->default('invoice');
            $table->string('amount_basis')->default('net');
            $table->unsignedSmallInteger('tax_year')->default(2026);
            $table->unsignedSmallInteger('vat_basis_points')->default(1_900);
            $table->unsignedSmallInteger('withholding_basis_points')->default(1_525);
        });
    }

    public function down(): void
    {
        Schema::table('proposals', function (Blueprint $table): void {
            $table->dropColumn([
                'document_type',
                'amount_basis',
                'tax_year',
                'vat_basis_points',
                'withholding_basis_points',
            ]);
        });
    }
};
