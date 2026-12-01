import { messages } from "@/i18n/es";
import type {
  AmountBasisOption,
  DocumentTypeOption,
  ProposalAmountBasis,
  ProposalDocumentType,
} from "@/features/proposals/types";

export const documentTypeOptions: DocumentTypeOption[] = [
  { value: "invoice", label: messages.totals.documentType.invoice },
  { value: "receipt", label: messages.totals.documentType.receipt },
];

export const amountBasisOptions: Record<ProposalDocumentType, AmountBasisOption[]> = {
  invoice: [
    { value: "net", label: messages.totals.amountBasis.net },
    { value: "total", label: messages.totals.amountBasis.total },
  ],
  receipt: [
    { value: "gross", label: messages.totals.amountBasis.gross },
    { value: "liquid", label: messages.totals.amountBasis.liquid },
  ],
};

export function parseDocumentType(value: string): ProposalDocumentType {
  return value as ProposalDocumentType;
}

export function parseAmountBasis(value: string): ProposalAmountBasis {
  return value as ProposalAmountBasis;
}

export function parseTaxYear(value: string): number {
  return Number(value);
}
