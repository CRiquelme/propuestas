<?php

// api/tests/Feature/ExampleTest.php
declare(strict_types=1);

use function Pest\Laravel\getJson;

it('responde health', function (): void {
    getJson('/api/health')
        ->assertOk()
        ->assertExactJson(['status' => 'ok']);
});
