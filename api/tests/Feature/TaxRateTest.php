<?php

declare(strict_types=1);

use App\Models\TaxRate;
use Database\Seeders\TaxRateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

use function Pest\Laravel\getJson;

uses(RefreshDatabase::class);

it('siembra únicamente las tasas configuradas para 2026 a 2028', function (): void {
    /** @var TestCase $this */
    $this->seed(TaxRateSeeder::class);

    expect(TaxRate::query()->orderBy('year')->get()->map(fn (TaxRate $rate): array => [
        $rate->year,
        $rate->vat_basis_points,
        $rate->withholding_basis_points,
    ])->all())->toBe([
        [2026, 1_900, 1_525],
        [2027, 1_900, 1_600],
        [2028, 1_900, 1_700],
    ]);
});

it('expone solo los años con tasas configuradas', function (): void {
    /** @var TestCase $this */
    $this->seed(TaxRateSeeder::class);

    getJson('/api/tax-rates')
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('data.0.year', 2026)
        ->assertJsonPath('data.2.year', 2028);
});
