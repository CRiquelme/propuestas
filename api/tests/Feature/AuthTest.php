<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

use function Pest\Laravel\getJson;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    /** @var TestCase $this */
    $webOriginValue = config('app.web_origin');
    $e2eOriginValue = config('app.e2e_origin');
    $webOrigin = is_string($webOriginValue) ? $webOriginValue : '';
    $e2eOrigin = is_string($e2eOriginValue) ? $e2eOriginValue : '';
    $stateful = ['localhost', '127.0.0.1', '::1'];
    foreach ([$webOrigin, $e2eOrigin] as $origin) {
        $parts = parse_url($origin);
        $host = is_array($parts) ? ($parts['host'] ?? null) : null;
        $port = is_array($parts) ? ($parts['port'] ?? null) : null;
        if (! is_string($host) || $host === '') {
            continue;
        }
        $stateful[] = is_int($port) ? $host.':'.$port : $host;
    }
    config(['sanctum.stateful' => array_values(array_unique($stateful))]);
    $this->withHeaders(['Origin' => $webOrigin]);
    cache()->flush();
});

it('registra un usuario y deja la sesión iniciada', function (): void {
    postJson('/api/register', [
        'name' => 'Ana Pérez',
        'email' => 'ana@example.cl',
        'password' => 'secreto123',
        'password_confirmation' => 'secreto123',
    ])
        ->assertCreated()
        ->assertJsonPath('data.email', 'ana@example.cl')
        ->assertJsonPath('data.name', 'Ana Pérez');

    expect(User::query()->where('email', 'ana@example.cl')->exists())->toBeTrue();
    expect(Auth::guard('web')->check())->toBeTrue();
});

it('rechaza un registro con contraseña corta o sin confirmación', function (): void {
    postJson('/api/register', [
        'name' => 'Ana Pérez',
        'email' => 'ana@example.cl',
        'password' => 'corta',
        'password_confirmation' => 'otra',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['password']);
});

it('inicia sesión con credenciales válidas', function (): void {
    User::factory()->create(['email' => 'ana@example.cl', 'password' => 'secreto123']);

    postJson('/api/login', [
        'email' => 'ana@example.cl',
        'password' => 'secreto123',
    ])
        ->assertOk()
        ->assertJsonPath('data.email', 'ana@example.cl');

    expect(Auth::guard('web')->check())->toBeTrue();
});

it('responde con un mensaje genérico cuando las credenciales son incorrectas', function (): void {
    User::factory()->create(['email' => 'ana@example.cl', 'password' => 'secreto123']);

    postJson('/api/login', [
        'email' => 'ana@example.cl',
        'password' => 'incorrecta',
    ])
        ->assertUnprocessable()
        ->assertJsonPath('message', 'Correo o contraseña incorrectos');

    expect(Auth::guard('web')->check())->toBeFalse();
});

it('responde 401 en /api/me sin sesión', function (): void {
    getJson('/api/me')->assertUnauthorized();
});

it('responde 401 en /api/proposals sin sesión', function (): void {
    getJson('/api/proposals')->assertUnauthorized();
});

it('cierra la sesión al hacer logout', function (): void {
    User::factory()->create(['email' => 'ana@example.cl', 'password' => 'secreto123']);

    postJson('/api/login', [
        'email' => 'ana@example.cl',
        'password' => 'secreto123',
    ])->assertOk();

    postJson('/api/logout')->assertNoContent();
    Auth::forgetGuards();
    getJson('/api/me')->assertUnauthorized();
});

it('limita a cinco intentos de login por minuto', function (): void {
    User::factory()->create(['email' => 'ana@example.cl', 'password' => 'secreto123']);

    foreach (range(1, 5) as $attempt) {
        postJson('/api/login', [
            'email' => 'ana@example.cl',
            'password' => 'incorrecta',
        ])->assertUnprocessable();
    }

    postJson('/api/login', [
        'email' => 'ana@example.cl',
        'password' => 'incorrecta',
    ])->assertStatus(429);
});
