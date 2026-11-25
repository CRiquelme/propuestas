<?php

// api/routes/api.php
declare(strict_types=1);

use App\Http\Controllers\ProposalController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => ['status' => 'ok']);
Route::apiResource('proposals', ProposalController::class)->only(['store', 'show', 'update']);
