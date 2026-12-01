<?php

declare(strict_types=1);

use App\Models\Proposal;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

use function Pest\Laravel\deleteJson;
use function Pest\Laravel\getJson;
use function Pest\Laravel\patchJson;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
});

it('lists proposals by most recently modified and loads a selected proposal from the API', function (): void {
    $older = User::query()->firstOrFail()->proposals()->create(['title' => 'Anterior', 'hourly_rate' => 20_000]);
    $newer = User::query()->firstOrFail()->proposals()->create(['title' => 'Reciente', 'hourly_rate' => 25_000]);
    Proposal::query()->whereKey($older->id)->update(['updated_at' => now()->subMinute()]);

    getJson('/api/proposals')
        ->assertOk()
        ->assertJsonPath('data.0.id', $newer->id)
        ->assertJsonPath('data.1.id', $older->id);

    getJson('/api/proposals/'.$newer->id)
        ->assertOk()
        ->assertJsonPath('data.title', 'Reciente');
});

it('updates proposal details and validates an optional email address', function (): void {
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Inicial', 'hourly_rate' => 20_000]);

    patchJson('/api/proposals/'.$proposal->id, [
        'title' => 'Actualizada',
        'applicant' => 'Ana Pérez',
        'email' => 'ana@example.cl',
        'description' => 'Diseño y desarrollo',
    ])
        ->assertOk()
        ->assertJsonPath('data.applicant', 'Ana Pérez')
        ->assertJsonPath('data.email', 'ana@example.cl')
        ->assertJsonPath('data.description', 'Diseño y desarrollo');

    patchJson('/api/proposals/'.$proposal->id, ['email' => 'correo-inválido'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('email');

    patchJson('/api/proposals/'.$proposal->id, ['email' => null])
        ->assertOk()
        ->assertJsonPath('data.email', null);
});

it('keeps incomplete item drafts out of totals and calculates complete items with integer values', function (): void {
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Ítems', 'hourly_rate' => 20_000]);

    postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => 'Diseño',
        'hours' => 0,
        'hourly_rate' => 20_000,
    ])->assertUnprocessable();

    postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => 'Diseño',
        'hours' => 2,
        'hourly_rate' => 0,
    ])->assertUnprocessable();

    $incomplete = postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => null,
        'hours' => null,
        'hourly_rate' => 20_000,
    ])
        ->assertCreated()
        ->assertJsonPath('data.cost', 0);

    $itemId = $incomplete->json('data.id');

    postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => 'Diseño',
        'hours' => 3,
        'hourly_rate' => 20_000,
    ])
        ->assertCreated()
        ->assertJsonPath('data.cost', 60_000);

    if (! is_int($itemId)) {
        throw new RuntimeException('The created item must have an integer id.');
    }

    deleteJson('/api/proposals/'.$proposal->id.'/items/'.$itemId)->assertNoContent();

    getJson('/api/proposals/'.$proposal->id)
        ->assertOk()
        ->assertJsonCount(1, 'data.items')
        ->assertJsonPath('data.items.0.cost', 60_000);
});

it('fix-96b312e keeps blank work items at zero cost for generated valid hours and rates', function (): void {
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Borradores', 'hourly_rate' => 20_000]);
    $seed = 96_312;

    foreach ([null, '', '   '] as $work) {
        $seed = (1103515245 * $seed + 12345) % 2147483648;
        $hours = ($seed % 40) + 1;
        $seed = (1103515245 * $seed + 12345) % 2147483648;
        $hourlyRate = ($seed % 1_000_000) + 1;

        postJson('/api/proposals/'.$proposal->id.'/items', [
            'work' => $work,
            'hours' => $hours,
            'hourly_rate' => $hourlyRate,
        ])
            ->assertCreated()
            ->assertJsonPath('data.cost', 0);
    }
});

it('returns zero cost when work is null even if hours are provided', function (): void {
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Borrador', 'hourly_rate' => 20_000]);

    postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => null,
        'hours' => 2,
        'hourly_rate' => 20_000,
    ])
        ->assertCreated()
        ->assertJsonPath('data.cost', 0);
});

it('updates proposal items through the proposal patch endpoint', function (): void {
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Inicial', 'hourly_rate' => 20_000]);
    $item = $proposal->items()->create(['work' => null, 'hours' => null, 'hourly_rate' => 20_000]);

    patchJson('/api/proposals/'.$proposal->id, [
        'items' => [[
            'id' => $item->id,
            'work' => 'Implementación',
            'hours' => 2,
            'hourly_rate' => 25_000,
        ]],
    ])
        ->assertOk()
        ->assertJsonPath('data.items.0.work', 'Implementación')
        ->assertJsonPath('data.items.0.hours', 2)
        ->assertJsonPath('data.items.0.cost', 50_000);
});

it('returns not found when deleting an item belonging to another proposal', function (): void {
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Una', 'hourly_rate' => 20_000]);
    $otherProposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Otra', 'hourly_rate' => 20_000]);
    $item = $otherProposal->items()->create(['work' => 'Privado', 'hours' => 1, 'hourly_rate' => 20_000]);

    deleteJson('/api/proposals/'.$proposal->id.'/items/'.$item->id)->assertNotFound();
});

it('deletes a proposal and removes it from the list', function (): void {
    $proposal = User::query()->firstOrFail()->proposals()->create(['title' => 'Eliminar', 'hourly_rate' => 20_000]);

    deleteJson('/api/proposals/'.$proposal->id)->assertNoContent();

    getJson('/api/proposals')->assertOk()->assertJsonCount(0, 'data');
});
