"use client";

import { formatCurrency } from "@/lib/format";
import { calculateProposalItemsCost } from "@/features/proposals/lib/items";
import { calculateProposalTotals } from "@/features/proposals/lib/totals";
import type {
  Proposal,
  ProposalAmountBasis,
  ProposalDocumentType,
  TaxRate,
} from "@/features/proposals/types";

type Props = { proposal: Proposal; rates: TaxRate[]; onChange: (proposal: Proposal) => void };

export function ProposalTotalsPanel({ proposal, rates, onChange }: Props) {
  const enteredAmount = Math.round(calculateProposalItemsCost(proposal.items));
  const totals = rates.some((entry) => entry.year === proposal.tax_year)
    ? calculateProposalTotals(
        {
          documentType: proposal.document_type,
          amountBasis: proposal.amount_basis,
          enteredAmount,
          taxYear: proposal.tax_year,
        },
        rates,
      )
    : proposal.totals;
  const rate = rates.find((entry) => entry.year === proposal.tax_year);

  function changeDocumentType(documentType: ProposalDocumentType): void {
    const amountBasis: ProposalAmountBasis = documentType === "invoice" ? "net" : "gross";
    onChange({ ...proposal, document_type: documentType, amount_basis: amountBasis });
  }

  function changeYear(year: number): void {
    const selected = rates.find((entry) => entry.year === year);
    if (selected)
      onChange({
        ...proposal,
        tax_year: selected.year,
        vat_basis_points: selected.vat_basis_points,
        withholding_basis_points: selected.withholding_basis_points,
      });
  }

  return (
    <section aria-labelledby="proposal-totals-heading" className="grid gap-4 border-t pt-5">
      <h2 id="proposal-totals-heading" className="text-lg font-semibold">
        Totales
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-2 text-sm font-medium">
          Tipo de documento
          <select
            aria-label="Tipo de documento"
            className="h-10 rounded-md border bg-background px-3"
            value={proposal.document_type}
            onChange={(event) => {
              changeDocumentType(event.currentTarget.value as ProposalDocumentType);
            }}
          >
            <option value="invoice">Factura</option>
            <option value="receipt">Boleta de honorarios</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Base del monto
          <select
            aria-label="Base del monto"
            className="h-10 rounded-md border bg-background px-3"
            value={proposal.amount_basis}
            onChange={(event) => {
              onChange({
                ...proposal,
                amount_basis: event.currentTarget.value as ProposalAmountBasis,
              });
            }}
          >
            {proposal.document_type === "invoice" ? (
              <>
                <option value="net">Neto</option>
                <option value="total">Total con IVA</option>
              </>
            ) : (
              <>
                <option value="gross">Bruto</option>
                <option value="liquid">Liqu&#237;do</option>
              </>
            )}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Año de tasas
          <select
            aria-label="Año de tasas"
            className="h-10 rounded-md border bg-background px-3"
            value={proposal.tax_year}
            onChange={(event) => {
              changeYear(Number(event.currentTarget.value));
            }}
          >
            {rates.map((entry) => (
              <option key={entry.year} value={entry.year}>
                {entry.year}
              </option>
            ))}
          </select>
        </label>
      </div>
      <dl className="grid gap-3 sm:grid-cols-3">
        {"net" in totals ? (
          <>
            <div>
              <dt className="text-sm text-muted-foreground">Neto</dt>
              <dd className="font-semibold">{formatCurrency(totals.net)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">
                IVA ({(rate?.vat_basis_points ?? 0) / 100}%)
              </dt>
              <dd className="font-semibold">{formatCurrency(totals.vat)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Total</dt>
              <dd className="font-semibold">{formatCurrency(totals.total)}</dd>
            </div>
          </>
        ) : (
          <>
            <div>
              <dt className="text-sm text-muted-foreground">Bruto</dt>
              <dd className="font-semibold">{formatCurrency(totals.gross)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">
                Retenci&#243;n ({(rate?.withholding_basis_points ?? 0) / 100}%)
              </dt>
              <dd className="font-semibold">{formatCurrency(totals.withholding)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Liqu&#237;do</dt>
              <dd className="font-semibold">{formatCurrency(totals.liquid)}</dd>
            </div>
          </>
        )}
      </dl>
    </section>
  );
}
