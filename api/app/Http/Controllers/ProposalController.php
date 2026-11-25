<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreProposalItemRequest;
use App\Http\Requests\UpdateProposalRequest;
use App\Http\Resources\ProposalItemResource;
use App\Http\Resources\ProposalResource;
use App\Models\Proposal;
use App\Models\ProposalItem;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use LogicException;

final class ProposalController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ProposalResource::collection(Proposal::query()->with('items')->orderByDesc('updated_at')->orderByDesc('id')->get());
    }

    public function store(): ProposalResource
    {
        $proposal = DB::transaction(function (): Proposal {
            $hourlyRate = config('proposals.hourly_rate');
            if (! is_int($hourlyRate)) {
                throw new LogicException('The configured proposal hourly rate must be an integer.');
            }
            $proposal = Proposal::query()->create(['title' => 'Nueva propuesta', 'hourly_rate' => $hourlyRate]);
            $proposal->items()->create(['work' => null, 'hours' => null, 'hourly_rate' => $hourlyRate]);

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
            /** @var array<string, mixed> $proposalData */
            $proposalData = array_intersect_key($validated, array_flip(['title', 'applicant', 'email', 'description']));
            $proposal->fill($proposalData)->save();
            if (isset($validated['items']) && is_array($validated['items'])) {
                foreach ($validated['items'] as $itemData) {
                    if (! is_array($itemData)) {
                        continue;
                    }
                    /** @var array<string, mixed> $itemData */
                    $itemId = $itemData['id'] ?? null;
                    unset($itemData['id']);
                    if (is_int($itemId)) {
                        $proposal->items()->findOrFail($itemId)->fill($itemData)->save();
                    }
                }
            } elseif (isset($validated['item']) && is_array($validated['item'])) {
                /** @var array<string, mixed> $legacyItem */
                $legacyItem = $validated['item'];
                $proposal->items()->firstOrFail()->fill($legacyItem)->save();
            }
        });

        return new ProposalResource($proposal->load('items'));
    }

    public function destroy(Proposal $proposal): Response
    {
        $proposal->delete();

        return response()->noContent();
    }

    public function storeItem(StoreProposalItemRequest $request, Proposal $proposal): ProposalItemResource
    {
        return new ProposalItemResource($proposal->items()->create($request->validated()));
    }

    public function destroyItem(Proposal $proposal, ProposalItem $item): Response
    {
        abort_unless($item->proposal_id === $proposal->id, 404);
        $item->delete();

        return response()->noContent();
    }
}
