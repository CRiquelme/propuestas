<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\TaxRate;
use Illuminate\Database\Seeder;

final class TaxRateSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['year' => 2026, 'vat_basis_points' => 1_900, 'withholding_basis_points' => 1_525],
            ['year' => 2027, 'vat_basis_points' => 1_900, 'withholding_basis_points' => 1_600],
            ['year' => 2028, 'vat_basis_points' => 1_900, 'withholding_basis_points' => 1_700],
        ] as $rate) {
            TaxRate::query()->updateOrCreate(['year' => $rate['year']], $rate);
        }
    }
}
