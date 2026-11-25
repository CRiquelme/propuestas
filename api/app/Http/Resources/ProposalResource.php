<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Proposal;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use LogicException;

final class ProposalResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $proposal = $this->resource;
        if (! $proposal instanceof Proposal) {
            throw new LogicException('The proposal resource requires a Proposal model.');
        }

        return [
            'id' => $proposal->id,
            'title' => $proposal->title,
            'applicant' => $proposal->applicant,
            'email' => $proposal->email,
            'description' => $proposal->description,
            'hourly_rate' => $proposal->hourly_rate,
            'updated_at' => $proposal->updated_at?->toISOString(),
            'items' => ProposalItemResource::collection($proposal->items),
        ];
    }
}
