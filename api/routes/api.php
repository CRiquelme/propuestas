<?php

declare(strict_types=1);

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProposalController;
use App\Http\Controllers\TaxRateController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => ['status' => 'ok']);
Route::get('/tax-rates', [TaxRateController::class, 'index']);

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/proposals', [ProposalController::class, 'index']);
    Route::post('/proposals', [ProposalController::class, 'store']);
    Route::get('/proposals/{proposal}', [ProposalController::class, 'show']);
    Route::patch('/proposals/{proposal}', [ProposalController::class, 'update']);
    Route::delete('/proposals/{proposal}', [ProposalController::class, 'destroy']);
    Route::post('/proposals/{proposal}/items', [ProposalController::class, 'storeItem']);
    Route::delete('/proposals/{proposal}/items/{item}', [ProposalController::class, 'destroyItem']);
});
