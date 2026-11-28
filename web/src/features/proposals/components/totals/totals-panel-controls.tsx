"use client";

import { FormField } from "@/components/form-field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type {
  Proposal,
  ProposalAmountBasis,
  ProposalDocumentType,
  TaxRate,
} from "@/features/proposals/types";

type AmountBasisOption = { value: ProposalAmountBasis; label: string };
type DocumentTypeOption = { value: ProposalDocumentType; label: string };

const documentTypeOptions: DocumentTypeOption[] = [
  { value: "invoice", label: "Factura" },
  { value: "receipt", label: "Boleta de honorarios" },
];

const amountBasisOptions: Record<ProposalDocumentType, AmountBasisOption[]> = {
  invoice: [
    { value: "net", label: "Neto" },
    { value: "total", label: "Total con IVA" },
  ],
  receipt: [
    { value: "gross", label: "Bruto" },
    { value: "liquid", label: "Líquido" },
  ],
};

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
      <FormField id="proposal-document-type" label="Tipo de documento">
        <NativeSelect
          id="proposal-document-type"
          aria-label="Tipo de documento"
          value={document_type}
          onChange={(event) => {
            onDocumentTypeChange(event.currentTarget.value as ProposalDocumentType);
          }}
        >
          {documentTypeOptions.map(({ value, label }) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>
      <FormField id="proposal-amount-basis" label="Base del monto">
        <NativeSelect
          id="proposal-amount-basis"
          aria-label="Base del monto"
          value={amount_basis}
          onChange={(event) => {
            onAmountBasisChange(event.currentTarget.value as ProposalAmountBasis);
          }}
        >
          {amountBasisOptions[document_type].map(({ value, label }) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>
      <FormField id="proposal-tax-year" label="Año de tasas">
        <NativeSelect
          id="proposal-tax-year"
          aria-label="Año de tasas"
          value={tax_year}
          onChange={(event) => {
            onYearChange(Number(event.currentTarget.value));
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
