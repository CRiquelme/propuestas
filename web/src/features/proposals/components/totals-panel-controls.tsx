"use client";

import type {
  Proposal,
  ProposalAmountBasis,
  ProposalDocumentType,
  TaxRate,
} from "@/features/proposals/types";

type Props = {
  proposal: Proposal;
  rates: TaxRate[];
  onChange: (proposal: Proposal) => void;
  onDocumentTypeChange: (documentType: ProposalDocumentType) => void;
  onYearChange: (year: number) => void;
};

export function ProposalTotalsControls({
  proposal,
  rates,
  onChange,
  onDocumentTypeChange,
  onYearChange,
}: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <label className="grid gap-2 text-sm font-medium">
        Tipo de documento
        <select
          aria-label="Tipo de documento"
          className="h-10 rounded-md border bg-background px-3"
          value={proposal.document_type}
          onChange={(event) => {
            onDocumentTypeChange(event.currentTarget.value as ProposalDocumentType);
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
            onYearChange(Number(event.currentTarget.value));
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
  );
}
