"use client";

import { FormField } from "@/components/form-field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { totalsCopy } from "@/features/proposals/lib/copy/totals";
import {
  amountBasisOptions,
  documentTypeOptions,
  parseAmountBasis,
  parseDocumentType,
  parseTaxYear,
} from "@/features/proposals/lib/totals-options";
import type {
  Proposal,
  ProposalAmountBasis,
  ProposalDocumentType,
  TaxRate,
} from "@/features/proposals/types";

type Props = {
  proposal: Proposal;
  rates: TaxRate[];
  onAmountBasisChange: (amountBasis: ProposalAmountBasis) => void;
  onDocumentTypeChange: (documentType: ProposalDocumentType) => void;
  onYearChange: (year: number) => void;
};

export function ProposalTotalsControls({
  proposal,
  rates,
  onAmountBasisChange,
  onDocumentTypeChange,
  onYearChange,
}: Props) {
  const { document_type, amount_basis, tax_year } = proposal;
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <FormField id="proposal-document-type" label={totalsCopy.documentType.label}>
        <NativeSelect
          id="proposal-document-type"
          aria-label={totalsCopy.documentType.label}
          value={document_type}
          onChange={(event) => {
            onDocumentTypeChange(parseDocumentType(event.currentTarget.value));
          }}
        >
          {documentTypeOptions.map(({ value, label }) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>
      <FormField id="proposal-amount-basis" label={totalsCopy.amountBasis.label}>
        <NativeSelect
          id="proposal-amount-basis"
          aria-label={totalsCopy.amountBasis.label}
          value={amount_basis}
          onChange={(event) => {
            onAmountBasisChange(parseAmountBasis(event.currentTarget.value));
          }}
        >
          {amountBasisOptions[document_type].map(({ value, label }) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>
      <FormField id="proposal-tax-year" label={totalsCopy.taxYear}>
        <NativeSelect
          id="proposal-tax-year"
          aria-label={totalsCopy.taxYear}
          value={tax_year}
          onChange={(event) => {
            onYearChange(parseTaxYear(event.currentTarget.value));
          }}
        >
          {rates.map(({ year }) => (
            <NativeSelectOption key={year} value={year}>
              {year}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>
    </div>
  );
}
