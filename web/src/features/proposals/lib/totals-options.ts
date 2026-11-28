import { totalsCopy } from "@/features/proposals/lib/copy/totals";
import type {
  AmountBasisOption,
  DocumentTypeOption,
  ProposalAmountBasis,
  ProposalDocumentType,
} from "@/features/proposals/types";

export const documentTypeOptions: DocumentTypeOption[] = [
  { value: "invoice", label: totalsCopy.documentType.invoice },
  { value: "receipt", label: totalsCopy.documentType.receipt },
];

export const amountBasisOptions: Record<ProposalDocumentType, AmountBasisOption[]> = {
  invoice: [
    { value: "net", label: totalsCopy.amountBasis.net },
    { value: "total", label: totalsCopy.amountBasis.total },
  ],
  receipt: [
    { value: "gross", label: totalsCopy.amountBasis.gross },
    { value: "liquid", label: totalsCopy.amountBasis.liquid },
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
