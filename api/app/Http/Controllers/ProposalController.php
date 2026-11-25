<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreProposalItemRequest;
use App\Http\Requests\UpdateProposalRequest;
use App\Http\Resources\ProposalItemResource;
use App\Http\Resources\ProposalResource;
use App\Models\Proposal;
use App\Models\ProposalItem;
use App\Models\TaxRate;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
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
            $taxRate = TaxRate::query()->where('year', 2026)->first();
            if ($taxRate === null) {
                throw ValidationException::withMessages(['tax_year' => 'No hay tasas configuradas para el año inicial.']);
            }
            $proposal = Proposal::query()->create([
                'title' => 'Nueva propuesta',
                'hourly_rate' => $hourlyRate,
                'document_type' => 'invoice',
                'amount_basis' => 'net',
                'tax_year' => $taxRate->year,
                'vat_basis_points' => $taxRate->vat_basis_points,
                'withholding_basis_points' => $taxRate->withholding_basis_points,
            ]);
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
        $documentType = is_string($validated['document_type'] ?? null)
            ? $validated['document_type']
            : $proposal->document_type;
        $amountBasis = is_string($validated['amount_basis'] ?? null)
            ? $validated['amount_basis']
            : $proposal->amount_basis;
        $isCompatibleBasis = $documentType === 'invoice'
            ? in_array($amountBasis, ['net', 'total'], true)
            : in_array($amountBasis, ['gross', 'liquid'], true);
        if (! $isCompatibleBasis) {
            throw ValidationException::withMessages(['amount_basis' => 'La base no corresponde al tipo de documento.']);
        }

        $taxYear = $proposal->tax_year;
        $vatBasisPoints = $proposal->vat_basis_points;
        $withholdingBasisPoints = $proposal->withholding_basis_points;
        if (array_key_exists('tax_year', $validated)) {
            $yearValue = $validated['tax_year'];
            if (! is_int($yearValue) && ! is_string($yearValue)) {
                throw ValidationException::withMessages(['tax_year' => 'El anio debe ser un entero configurado.']);
            }
            $taxRate = TaxRate::query()->where('year', (int) $yearValue)->first();
            if ($taxRate === null) {
                throw ValidationException::withMessages(['tax_year' => 'No hay tasas configuradas para ese año.']);
            }
            $taxYear = $taxRate->year;
            $vatBasisPoints = $taxRate->vat_basis_points;
            $withholdingBasisPoints = $taxRate->withholding_basis_points;
        }

        DB::transaction(function () use ($proposal, $validated, $documentType, $amountBasis, $taxYear, $vatBasisPoints, $withholdingBasisPoints): void {
            /** @var array<string, mixed> $proposalData */
            $proposalData = array_intersect_key($validated, array_flip(['title', 'applicant', 'email', 'description']));
            $proposalData['document_type'] = $documentType;
            $proposalData['amount_basis'] = $amountBasis;
            $proposalData['tax_year'] = $taxYear;
            $proposalData['vat_basis_points'] = $vatBasisPoints;
            $proposalData['withholding_basis_points'] = $withholdingBasisPoints;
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
