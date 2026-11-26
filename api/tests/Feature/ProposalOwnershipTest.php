<?php

declare(strict_types=1);

use App\Models\Proposal;
use App\Models\User;
use Database\Seeders\TaxRateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\deleteJson;
use function Pest\Laravel\getJson;
use function Pest\Laravel\patchJson;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    /** @var TestCase $this */
    $this->seed(TaxRateSeeder::class);
});

/** @param array<string, mixed> $attributes */
function ownedProposal(User $owner, array $attributes = []): Proposal
{
    return $owner->proposals()->create(array_merge([
        'title' => 'Privada',
        'hourly_rate' => 20_000,
        'document_type' => 'invoice',
        'amount_basis' => 'net',
        'tax_year' => 2026,
        'vat_basis_points' => 1_900,
        'withholding_basis_points' => 1_525,
    ], $attributes));
}

it('oculta las propuestas ajenas en el listado y responde 404 en show, update y delete', function (): void {
    /** @var TestCase $this */
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $proposal = ownedProposal($owner);

    actingAs($intruder)
        ->getJson('/api/proposals')
        ->assertOk()
        ->assertJsonCount(0, 'data');

    getJson('/api/proposals/'.$proposal->id)->assertNotFound()->assertStatus(404);
    patchJson('/api/proposals/'.$proposal->id, ['title' => 'Alterada'])->assertNotFound()->assertStatus(404);
    deleteJson('/api/proposals/'.$proposal->id)->assertNotFound()->assertStatus(404);

    expect(Proposal::query()->find($proposal->id))->not->toBeNull();
});

it('responde 404 al crear o borrar ítems en una propuesta ajena', function (): void {
    /** @var TestCase $this */
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $proposal = ownedProposal($owner);
    $item = $proposal->items()->create(['work' => 'Secreto', 'hours' => 1, 'hourly_rate' => 20_000]);

    actingAs($intruder);

    postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => 'Intrusión',
        'hours' => 1,
        'hourly_rate' => 20_000,
    ])->assertNotFound()->assertStatus(404);

    deleteJson('/api/proposals/'.$proposal->id.'/items/'.$item->id)
        ->assertNotFound()
        ->assertStatus(404);

    expect($proposal->items()->count())->toBe(1);
});

it('responde 404 al borrar un ítem ajeno aunque la propuesta sea propia', function (): void {
    /** @var TestCase $this */
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $ownProposal = ownedProposal($owner);
    $foreignProposal = ownedProposal($intruder);
    $foreignItem = $foreignProposal->items()->create([
        'work' => 'Ajeno',
        'hours' => 1,
        'hourly_rate' => 20_000,
    ]);

    actingAs($owner)
        ->deleteJson('/api/proposals/'.$ownProposal->id.'/items/'.$foreignItem->id)
        ->assertNotFound()
        ->assertStatus(404);

    expect($foreignItem->fresh())->not->toBeNull();
});

it('asigna la propuesta nueva al usuario autenticado aunque el cliente envíe user_id', function (): void {
    /** @var TestCase $this */
    $owner = User::factory()->create();
    $other = User::factory()->create();

    $created = actingAs($owner)->postJson('/api/proposals', ['user_id' => $other->id])
        ->assertCreated()
        ->assertJsonMissingPath('data.user_id');

    $proposalId = $created->json('data.id');
    if (! is_int($proposalId)) {
        throw new RuntimeException('The API response must include an integer proposal id.');
    }

    expect(Proposal::query()->findOrFail($proposalId)->user_id)->toBe($owner->id);

    patchJson('/api/proposals/'.$proposalId, ['user_id' => $other->id])->assertOk();

    expect(Proposal::query()->findOrFail($proposalId)->user_id)->toBe($owner->id);
});

it('sigue respondiendo 401 sin sesión en los endpoints de propuestas', function (): void {
    /** @var TestCase $this */
    $owner = User::factory()->create();
    $proposal = ownedProposal($owner);
    $item = $proposal->items()->create(['work' => 'Secreto', 'hours' => 1, 'hourly_rate' => 20_000]);

    getJson('/api/proposals')->assertUnauthorized();
    postJson('/api/proposals')->assertUnauthorized();
    getJson('/api/proposals/'.$proposal->id)->assertUnauthorized();
    patchJson('/api/proposals/'.$proposal->id, ['title' => 'Alterada'])->assertUnauthorized();
    deleteJson('/api/proposals/'.$proposal->id)->assertUnauthorized();
    postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => 'Intrusión',
        'hours' => 1,
        'hourly_rate' => 20_000,
    ])->assertUnauthorized();
    deleteJson('/api/proposals/'.$proposal->id.'/items/'.$item->id)->assertUnauthorized();
});

it('mantiene públicas las rutas de health y tasas', function (): void {
    /** @var TestCase $this */
    getJson('/api/health')->assertOk()->assertJsonPath('status', 'ok');
    getJson('/api/tax-rates')->assertOk()->assertJsonCount(3, 'data');
});
