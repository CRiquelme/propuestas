<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProposalRequest;
use App\Http\Resources\ProposalResource;
use App\Models\Proposal;
use Illuminate\Support\Facades\DB;
use LogicException;

final class ProposalController extends Controller
{
    public function store(): ProposalResource
    {
        $proposal = DB::transaction(function (): Proposal {
            $hourlyRate = config('proposals.hourly_rate');

            if (! is_int($hourlyRate)) {
                throw new LogicException('The configured proposal hourly rate must be an integer.');
            }

            $proposal = Proposal::query()->create([
                'title' => 'Nueva propuesta',
                'hourly_rate' => $hourlyRate,
            ]);

            $proposal->items()->create([
                'work' => null,
                'hours' => null,
                'hourly_rate' => $hourlyRate,
            ]);

            return $proposal->load('items');
        });

        return new ProposalResource($proposal);
    }

    public function show(Proposal $proposal): ProposalResource
    {
        return new ProposalResource($proposal->load('items'));
    }

    public function update(UpdateProposalRequest $request, Proposal $proposal): ProposalResource
    {
        $validated = $request->validated();

        DB::transaction(function () use ($proposal, $validated): void {
            if (isset($validated['title']) && is_string($validated['title'])) {
                $proposal->title = $validated['title'];
                $proposal->save();
            }

            if (isset($validated['item']) && is_array($validated['item'])) {
                $item = $proposal->items()->firstOrFail();

                /** @var array{work?: string|null, hours?: int|null} $itemData */
                $itemData = $validated['item'];

                $item->fill($itemData);
                $item->save();
            }
        });

        return new ProposalResource($proposal->load('items'));
    }
}
