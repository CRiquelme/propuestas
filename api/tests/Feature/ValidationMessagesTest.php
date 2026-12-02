<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

use function Pest\Laravel\patchJson;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    /** @var TestCase $this */
    $webOriginValue = config('app.web_origin');
    $webOrigin = is_string($webOriginValue) ? $webOriginValue : '';
    $this->withHeaders(['Origin' => $webOrigin]);
});

it('login sin email responde mensaje en español', function (): void {
    postJson('/api/login', [
        'email' => '',
        'password' => 'secreto123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'Escribe tu correo.');
});

it('login con email mal formado responde mensaje en español', function (): void {
    postJson('/api/login', [
        'email' => 'correo-invalido',
        'password' => 'secreto123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'El correo no es válido.');
});

it('registro con correo duplicado responde mensaje en español', function (): void {
    User::factory()->create(['email' => 'ana@example.cl']);

    postJson('/api/register', [
        'name' => 'Ana',
        'email' => 'ana@example.cl',
        'password' => 'secreto123',
        'password_confirmation' => 'secreto123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'Ese correo ya está registrado.');
});

it('registro con correo en mayúsculas responde mensaje en español', function (): void {
    postJson('/api/register', [
        'name' => 'Carlos',
        'email' => 'Carlos@Example.CL',
        'password' => 'secreto123',
        'password_confirmation' => 'secreto123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'El correo no es válido.');
});

it('registro con nombre mayor a 255 responde mensaje en español', function (): void {
    postJson('/api/register', [
        'name' => str_repeat('a', 256),
        'email' => 'nuevo@example.cl',
        'password' => 'secreto123',
        'password_confirmation' => 'secreto123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['name'])
        ->assertJsonPath('errors.name.0', 'El nombre admite hasta 255 caracteres.');
});

it('actualización con título mayor a 255 responde mensaje en español', function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
    $proposal = User::query()->firstOrFail()->proposals()->create([
        'title' => 'Inicial',
        'hourly_rate' => 20_000,
    ]);

    patchJson('/api/proposals/'.$proposal->id, [
        'title' => str_repeat('t', 256),
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['title'])
        ->assertJsonPath('errors.title.0', 'El título admite hasta 255 caracteres.');
});

it('actualización con applicant mayor a 255 responde mensaje en español', function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
    $proposal = User::query()->firstOrFail()->proposals()->create([
        'title' => 'Inicial',
        'hourly_rate' => 20_000,
    ]);

    patchJson('/api/proposals/'.$proposal->id, [
        'applicant' => str_repeat('a', 256),
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['applicant'])
        ->assertJsonPath('errors.applicant.0', 'El solicitante admite hasta 255 caracteres.');
});

it('actualización con email mal formado responde mensaje en español', function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
    $proposal = User::query()->firstOrFail()->proposals()->create([
        'title' => 'Inicial',
        'hourly_rate' => 20_000,
    ]);

    patchJson('/api/proposals/'.$proposal->id, [
        'email' => 'no-es-correo',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'El correo no es válido.');
});

it('actualización con description mayor a 5000 responde mensaje en español', function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
    $proposal = User::query()->firstOrFail()->proposals()->create([
        'title' => 'Inicial',
        'hourly_rate' => 20_000,
    ]);

    patchJson('/api/proposals/'.$proposal->id, [
        'description' => str_repeat('d', 5001),
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['description'])
        ->assertJsonPath('errors.description.0', 'La descripción admite hasta 5000 caracteres.');
});

it('crear ítem con hours 0 responde mensaje en español', function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
    $proposal = User::query()->firstOrFail()->proposals()->create([
        'title' => 'Inicial',
        'hourly_rate' => 20_000,
    ]);

    postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => 'Diseño',
        'hours' => 0,
        'hourly_rate' => 20_000,
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['hours'])
        ->assertJsonPath('errors.hours.0', 'Las horas deben ser un entero de al menos 1.');
});

it('crear ítem con hourly_rate 0 responde mensaje en español', function (): void {
    /** @var TestCase $this */
    $this->actingAs(User::factory()->create());
    $proposal = User::query()->firstOrFail()->proposals()->create([
        'title' => 'Inicial',
        'hourly_rate' => 20_000,
    ]);

    postJson('/api/proposals/'.$proposal->id.'/items', [
        'work' => 'Diseño',
        'hours' => 2,
        'hourly_rate' => 0,
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['hourly_rate'])
        ->assertJsonPath('errors.hourly_rate.0', 'El valor hora debe ser un entero de al menos 1.');
});
