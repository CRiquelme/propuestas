<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Proposal;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use LogicException;

final class ProposalResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $proposal = $this->resource;

        if (! $proposal instanceof Proposal) {
            throw new LogicException('The proposal resource requires a Proposal model.');
        }

        return [
            'id' => $proposal->id,
            'title' => $proposal->title,
            'hourly_rate' => $proposal->hourly_rate,
            'items' => ProposalItemResource::collection($proposal->items),
        ];
    }
}
