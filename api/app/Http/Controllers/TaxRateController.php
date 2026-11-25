<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\TaxRate;
use Illuminate\Http\JsonResponse;

final class TaxRateController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => TaxRate::query()
                ->orderBy('year')
                ->get(['year', 'vat_basis_points', 'withholding_basis_points']),
        ]);
    }
}
