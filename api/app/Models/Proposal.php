<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $title
 * @property string|null $applicant
 * @property string|null $email
 * @property string|null $description
 * @property int $hourly_rate
 * @property string $document_type
 * @property string $amount_basis
 * @property int $tax_year
 * @property int $vat_basis_points
 * @property int $withholding_basis_points
 * @property-read Collection<int, ProposalItem> $items
 */
final class Proposal extends Model
{
    protected $fillable = [
        'title',
        'applicant',
        'email',
        'description',
        'hourly_rate',
        'document_type',
        'amount_basis',
        'tax_year',
        'vat_basis_points',
        'withholding_basis_points',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'hourly_rate' => 'integer',
            'tax_year' => 'integer',
            'vat_basis_points' => 'integer',
            'withholding_basis_points' => 'integer',
        ];
    }

    /** @return HasMany<ProposalItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(ProposalItem::class);
    }
}
