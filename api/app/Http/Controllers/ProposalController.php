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
        return ProposalResource::collection(Proposal::query()->with('items')->orderByDesc('updated_at')->orderByDesc('id')->get());
    }

    public function store(): ProposalResource
    {
        return new ProposalResource($this->proposalService->create());
    }

    public function show(Proposal $proposal): ProposalResource
    {
        return new ProposalResource($proposal->load('items'));
    }

    public function update(UpdateProposalRequest $request, Proposal $proposal): ProposalResource
    {
        return new ProposalResource($this->proposalService->update($proposal, $request->validated()));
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
