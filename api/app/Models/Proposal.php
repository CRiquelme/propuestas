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
 * @property-read Collection<int, ProposalItem> $items
 */
final class Proposal extends Model
{
    protected $fillable = ['title', 'applicant', 'email', 'description', 'hourly_rate'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['hourly_rate' => 'integer'];
    }

    /** @return HasMany<ProposalItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(ProposalItem::class);
    }
}
