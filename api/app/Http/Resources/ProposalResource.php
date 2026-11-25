<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Domain\ProposalTotals;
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

        $amount = 0;
        foreach ($proposal->items as $item) {
            if ($item->work !== null && trim($item->work) !== '' && $item->hours !== null && $item->hours > 0) {
                $amount += ProposalTotals::itemCost($item->hours, $item->hourly_rate);
            }
        }

        return [
            'id' => $proposal->id,
            'title' => $proposal->title,
            'applicant' => $proposal->applicant,
            'email' => $proposal->email,
            'description' => $proposal->description,
            'hourly_rate' => $proposal->hourly_rate,
            'document_type' => $proposal->document_type,
            'amount_basis' => $proposal->amount_basis,
            'tax_year' => $proposal->tax_year,
            'vat_basis_points' => $proposal->vat_basis_points,
            'withholding_basis_points' => $proposal->withholding_basis_points,
            'totals' => ProposalTotals::calculate(
                $amount,
                $proposal->document_type,
                $proposal->amount_basis,
                $proposal->vat_basis_points,
                $proposal->withholding_basis_points,
            ),
            'updated_at' => $proposal->updated_at?->toISOString(),
            'items' => ProposalItemResource::collection($proposal->items),
        ];
    }
}
