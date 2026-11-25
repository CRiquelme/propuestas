<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Domain\ProposalTotals;
use App\Models\ProposalItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use LogicException;

final class ProposalItemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $item = $this->resource;

        if (! $item instanceof ProposalItem) {
            throw new LogicException('The proposal item resource requires a ProposalItem model.');
        }

        return [
            'id' => $item->id,
            'work' => $item->work,
            'hours' => $item->hours,
            'hourly_rate' => $item->hourly_rate,
            'cost' => $item->work !== null && trim($item->work) !== '' && $item->hours !== null
                ? ProposalTotals::itemCost($item->hours, $item->hourly_rate)
                : 0,
        ];
    }
}
