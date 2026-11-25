<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $year
 * @property int $vat_basis_points
 * @property int $withholding_basis_points
 */
final class TaxRate extends Model
{
    protected $fillable = ['year', 'vat_basis_points', 'withholding_basis_points'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'vat_basis_points' => 'integer',
            'withholding_basis_points' => 'integer',
        ];
    }
}
