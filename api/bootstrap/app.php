<?php

declare(strict_types=1);

use Dotenv\Dotenv;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

$root = dirname(__DIR__, 2);
if (! is_file($root.'/.env') && ! is_file($root.'/.env.example')) {
    $root = dirname(__DIR__);
}
if (is_file($root.'/.env') || is_file($root.'/.env.example')) {
    $envFile = is_file($root.'/.env') ? '.env' : '.env.example';
    Dotenv::createImmutable($root, $envFile)->safeLoad();
}

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function (): void {
            RateLimiter::for('login', function (Request $request): Limit {
                $identity = mb_strtolower((string) $request->input('email'));

                return Limit::perMinute(5)->by(hash('sha256', $request->ip().'|'.$identity));
            });
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
