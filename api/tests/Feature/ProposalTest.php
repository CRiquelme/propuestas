<?php

declare(strict_types=1);

use App\Models\Proposal;
use App\Models\User;
use Database\Seeders\TaxRateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

use function Pest\Laravel\assertDatabaseCount;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\getJson;
use function Pest\Laravel\patchJson;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
    $this->seed(TaxRateSeeder::class);
});

it('creates a proposal with one empty item at the configured hourly rate', function (): void {
    config(['proposals.hourly_rate' => 20_000]);

    $response = postJson('/api/proposals');

    $response
        ->assertCreated()
        ->assertJsonPath('data.title', 'Nueva propuesta')
        ->assertJsonPath('data.hourly_rate', 20_000)
        ->assertJsonPath('data.items.0.work', null)
        ->assertJsonPath('data.items.0.hours', null)
        ->assertJsonPath('data.items.0.hourly_rate', 20_000)
        ->assertJsonPath('data.items.0.cost', 0);

    $proposal = Proposal::query()->with('items')->firstOrFail();
    expect($proposal->user_id)->toBe(auth()->id());
    $proposal->setAttribute('hourly_rate', '20000');
    $item = $proposal->items->firstOrFail();
    $item->setAttribute('hours', '2');
    $item->setAttribute('hourly_rate', '20000');

    expect($proposal->hourly_rate)->toBeInt();
    expect($item->hours)->toBeInt();
    expect($item->hourly_rate)->toBeInt();

    assertDatabaseCount('proposals', 1);
    assertDatabaseCount('proposal_items', 1);
});

it('persists the proposal item and returns its calculated cost after a reload', function (): void {
    config(['proposals.hourly_rate' => 20_000]);

    $createdProposal = postJson('/api/proposals')->assertCreated();
    $proposalId = $createdProposal->json('data.id');

    if (! is_int($proposalId)) {
        throw new RuntimeException('The API response must include an integer proposal id.');
    }

    patchJson("/api/proposals/{$proposalId}", [
        'title' => 'Diseño de landing',
        'item' => [
            'work' => 'Diseño',
            'hours' => 2,
        ],
    ])
        ->assertOk()
        ->assertJsonPath('data.title', 'Diseño de landing')
        ->assertJsonPath('data.items.0.work', 'Diseño')
        ->assertJsonPath('data.items.0.hours', 2)
        ->assertJsonPath('data.items.0.hourly_rate', 20_000)
        ->assertJsonPath('data.items.0.cost', 40_000);

    $proposal = Proposal::query()->with('items')->findOrFail($proposalId);
    $item = $proposal->items->firstOrFail();

    expect($item->hours)->toBeInt();
    expect($item->hourly_rate)->toBeInt();

    assertDatabaseHas('proposals', [
        'id' => $proposalId,
        'title' => 'Diseño de landing',
    ]);
    assertDatabaseHas('proposal_items', [
        'proposal_id' => $proposalId,
        'work' => 'Diseño',
        'hours' => 2,
        'hourly_rate' => 20_000,
    ]);

    getJson("/api/proposals/{$proposalId}")
        ->assertOk()
        ->assertJsonPath('data.title', 'Diseño de landing')
        ->assertJsonPath('data.items.0.cost', 40_000);
});
