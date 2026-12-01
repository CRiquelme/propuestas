<?php

declare(strict_types=1);

use Illuminate\Routing\Route as LaravelRoute;
use Illuminate\Routing\RouteCollection;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

use function Pest\Laravel\get;
use function Pest\Laravel\getJson;

it('expone la especificacion OpenAPI en JSON', function (): void {
    /** @var TestCase $this */
    $response = getJson('/docs/api.json');

    $response->assertOk()
        ->assertJsonStructure([
            'openapi',
            'info' => ['title'],
            'paths',
        ]);

    /** @var array{openapi: string, info: array{title: string}, paths: array<string, mixed>} $document */
    $document = $response->json();

    expect($document['openapi'])->toBeString();
    expect($document['openapi'] !== '')->toBeTrue();
    expect($document['info']['title'])->toBeString();
    expect($document['info']['title'] !== '')->toBeTrue();
    expect($document['paths'])->toBeArray();
    expect($document['paths'] !== [])->toBeTrue();
});

it('documenta todas las rutas registradas bajo api', function (): void {
    /** @var TestCase $this */
    /** @var array<string, mixed> $paths */
    $paths = getJson('/docs/api.json')->json('paths') ?? [];
    $documentedPaths = array_keys($paths);

    /** @var RouteCollection $routes */
    $routes = Route::getRoutes();

    $apiPaths = [];

    foreach ($routes as $route) {
        if (! $route instanceof LaravelRoute) {
            continue;
        }

        $uri = '/'.$route->uri();

        if ($uri !== '/api' && ! str_starts_with($uri, '/api/')) {
            continue;
        }

        $path = preg_replace('#^/api#', '', $uri) ?: '/';
        $path = str_starts_with($path, '/') ? $path : '/'.$path;
        $apiPaths[$path] = $path;
    }

    $apiPaths = array_values($apiPaths);

    expect($apiPaths !== [])->toBeTrue();

    foreach ($apiPaths as $path) {
        expect(in_array($path, $documentedPaths, true))->toBeTrue();
    }
});

it('expone la UI interactiva de la documentacion', function (): void {
    /** @var TestCase $this */
    get('/docs/api')->assertOk();
});
