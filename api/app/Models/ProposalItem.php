<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $proposal_id
 * @property string|null $work
 * @property int|null $hours
 * @property int $hourly_rate
 */
final class ProposalItem extends Model
{
    protected $fillable = ['work', 'hours', 'hourly_rate'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'hours' => 'integer',
            'hourly_rate' => 'integer',
        ];
    }
}
