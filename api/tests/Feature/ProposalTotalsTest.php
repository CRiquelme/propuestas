<?php

declare(strict_types=1);

use App\Models\TaxRate;
use App\Models\User;
use Database\Seeders\TaxRateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\getJson;
use function Pest\Laravel\patchJson;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
});

it('creates proposals with valid Factura defaults and a 2026 rate snapshot', function (): void {
    /** @var TestCase $this */
    $this->seed(TaxRateSeeder::class);

    $response = postJson('/api/proposals')->assertCreated();

    $response
        ->assertJsonPath('data.document_type', 'invoice')
        ->assertJsonPath('data.amount_basis', 'net')
        ->assertJsonPath('data.tax_year', 2026)
        ->assertJsonPath('data.vat_basis_points', 1_900)
        ->assertJsonPath('data.withholding_basis_points', 1_525);
});

it('gives existing proposals valid defaults from the migration', function (): void {
    /** @var TestCase $this */
    $this->seed(TaxRateSeeder::class);

    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Anterior', 'hourly_rate' => 20_000]);

    assertDatabaseHas('proposals', [
        'id' => $proposal->id,
        'document_type' => 'invoice',
        'amount_basis' => 'net',
        'tax_year' => 2026,
        'vat_basis_points' => 1_900,
        'withholding_basis_points' => 1_525,
    ]);

    getJson('/api/proposals/'.$proposal->id)
        ->assertOk()
        ->assertJsonPath('data.document_type', 'invoice')
        ->assertJsonPath('data.totals', ['net' => 0, 'vat' => 0, 'total' => 0]);
});

it('rejects a year that has no seeded tax rates', function (): void {
    /** @var TestCase $this */
    $this->seed(TaxRateSeeder::class);
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Año inválido', 'hourly_rate' => 20_000]);

    patchJson('/api/proposals/'.$proposal->id, ['tax_year' => 2025])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('tax_year');
});

it('snapshots rates from the table and refreshes them when the proposal year changes', function (): void {
    /** @var TestCase $this */
    $this->seed(TaxRateSeeder::class);
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Boleta', 'hourly_rate' => 20_000]);
    $proposal->items()->create(['work' => 'Servicio', 'hours' => 5, 'hourly_rate' => 20_000]);

    patchJson('/api/proposals/'.$proposal->id, [
        'document_type' => 'receipt',
        'amount_basis' => 'gross',
        'tax_year' => 2026,
    ])
        ->assertOk()
        ->assertJsonPath('data.tax_year', 2026)
        ->assertJsonPath('data.vat_basis_points', 1_900)
        ->assertJsonPath('data.withholding_basis_points', 1_525)
        ->assertJsonPath('data.totals', ['gross' => 100_000, 'withholding' => 15_250, 'liquid' => 84_750]);

    patchJson('/api/proposals/'.$proposal->id, ['tax_year' => 2027])
        ->assertOk()
        ->assertJsonPath('data.tax_year', 2027)
        ->assertJsonPath('data.vat_basis_points', 1_900)
        ->assertJsonPath('data.withholding_basis_points', 1_600)
        ->assertJsonPath('data.totals', ['gross' => 100_000, 'withholding' => 16_000, 'liquid' => 84_000]);
});

it('uses rates read from the tax rate table for calculations', function (): void {
    /** @var TestCase $this */
    $this->seed(TaxRateSeeder::class);
    TaxRate::query()->where('year', 2026)->update(['vat_basis_points' => 2_100]);
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Factura', 'hourly_rate' => 20_000]);
    $proposal->items()->create(['work' => 'Servicio', 'hours' => 5, 'hourly_rate' => 20_000]);

    patchJson('/api/proposals/'.$proposal->id, [
        'document_type' => 'invoice',
        'amount_basis' => 'net',
        'tax_year' => 2026,
    ])
        ->assertOk()
        ->assertJsonPath('data.vat_basis_points', 2_100)
        ->assertJsonPath('data.totals', ['net' => 100_000, 'vat' => 21_000, 'total' => 121_000]);
});

it('returns a clear validation error when creating a proposal without configured rates', function (): void {
    postJson('/api/proposals')
        ->assertUnprocessable()
        ->assertJsonValidationErrors('tax_year')
        ->assertJsonPath('errors.tax_year.0', fn (string $message): bool => str_contains($message, 'tasas configuradas'));
});
