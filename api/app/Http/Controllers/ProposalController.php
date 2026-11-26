<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreProposalItemRequest;
use App\Http\Requests\UpdateProposalRequest;
use App\Http\Resources\ProposalItemResource;
use App\Http\Resources\ProposalResource;
use App\Models\Proposal;
use App\Models\ProposalItem;
use App\Services\ProposalService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

final class ProposalController extends Controller
{
    public function __construct(private ProposalService $proposalService) {}

    public function index(): AnonymousResourceCollection
    {
        return ProposalResource::collection(
            Proposal::query()->where('user_id', auth()->id())->with('items')->orderByDesc('updated_at')->orderByDesc('id')->get(),
        );
    }

    public function store(): ProposalResource
    {
        return new ProposalResource($this->proposalService->create());
    }

    public function show(Proposal $proposal): ProposalResource
    {
        $this->authorize('view', $proposal);

        return new ProposalResource($proposal->load('items'));
    }

    public function update(UpdateProposalRequest $request, Proposal $proposal): ProposalResource
    {
        $this->authorize('update', $proposal);

        return new ProposalResource($this->proposalService->update($proposal, $request->validated()));
    }

    public function destroy(Proposal $proposal): Response
    {
        $this->authorize('delete', $proposal);
        $proposal->delete();

        return response()->noContent();
    }

    public function storeItem(StoreProposalItemRequest $request, Proposal $proposal): ProposalItemResource
    {
        $this->authorize('update', $proposal);

        return new ProposalItemResource($proposal->items()->create($request->validated()));
    }

    public function destroyItem(Proposal $proposal, ProposalItem $item): Response
    {
        $this->authorize('delete', $proposal);
        abort_unless((int) $item->proposal_id === (int) $proposal->id, 404);
        $item->delete();

        return response()->noContent();
    }
}
