"use client";

import { SelectField } from "@/components/select-field";
import { messages } from "@/i18n/es";
import { WORKSPACE_TOTALS_CONTROLS_CLASS } from "@/features/proposals/lib/workspace/workspace-layout-classes";
import {
  amountBasisOptions,
  documentTypeOptions,
  parseAmountBasis,
  parseDocumentType,
  parseTaxYear,
} from "@/features/proposals/lib/totals/totals-options";
import type { ProposalTotalsControlsProps } from "@/types";

export function ProposalTotalsControls({
  proposal,
  rates,
  onAmountBasisChange,
  onDocumentTypeChange,
  onYearChange,
}: ProposalTotalsControlsProps) {
  const { document_type, amount_basis, tax_year } = proposal;
  return (
    <div className={WORKSPACE_TOTALS_CONTROLS_CLASS}>
      <SelectField
        id="proposal-document-type"
        label={messages.totals.documentType.label}
        value={document_type}
        onValueChange={(value) => {
          onDocumentTypeChange(parseDocumentType(value));
        }}
        options={documentTypeOptions}
      />
      <SelectField
        id="proposal-amount-basis"
        label={messages.totals.amountBasis.label}
        value={amount_basis}
        onValueChange={(value) => {
          onAmountBasisChange(parseAmountBasis(value));
        }}
        options={amountBasisOptions[document_type]}
      />
      <SelectField
        id="proposal-tax-year"
        label={messages.totals.taxYear}
        value={tax_year}
        onValueChange={(value) => {
          onYearChange(parseTaxYear(value));
        }}
        options={rates.map(({ year }) => ({ value: year, label: year }))}
      />
    </div>
  );
}
