"use client";

import { SelectField } from "@/components/select-field";
import { totalsCopy } from "@/features/proposals/lib/copy/totals";
import {
  amountBasisOptions,
  documentTypeOptions,
  parseAmountBasis,
  parseDocumentType,
  parseTaxYear,
} from "@/features/proposals/lib/totals/totals-options";
import type { ProposalTotalsControlsProps } from "@/features/proposals/types";

export function ProposalTotalsControls({
  proposal,
  rates,
  onAmountBasisChange,
  onDocumentTypeChange,
  onYearChange,
}: ProposalTotalsControlsProps) {
  const { document_type, amount_basis, tax_year } = proposal;
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <SelectField
        id="proposal-document-type"
        label={totalsCopy.documentType.label}
        value={document_type}
        onValueChange={(value) => {
          onDocumentTypeChange(parseDocumentType(value));
        }}
        options={documentTypeOptions}
      />
      <SelectField
        id="proposal-amount-basis"
        label={totalsCopy.amountBasis.label}
        value={amount_basis}
        onValueChange={(value) => {
          onAmountBasisChange(parseAmountBasis(value));
        }}
        options={amountBasisOptions[document_type]}
      />
      <SelectField
        id="proposal-tax-year"
        label={totalsCopy.taxYear}
        value={tax_year}
        onValueChange={(value) => {
          onYearChange(parseTaxYear(value));
        }}
        options={rates.map(({ year }) => ({ value: year, label: year }))}
      />
    </div>
  );
}
