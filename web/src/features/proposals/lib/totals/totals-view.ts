import { calculateProposalItemsCost } from "@/features/proposals/lib/items/items";
import { messages } from "@/i18n/es";
import { calculateProposalTotals } from "@/features/proposals/lib/totals/totals";
import { formatCurrency } from "@/shared/format/format";
import type {
  InvoiceTotals,
  Proposal,
  ProposalAmountBasis,
  ProposalDocumentType,
  ReceiptTotals,
  TaxRate,
} from "@/features/proposals/types";

export type TotalsRow = { label: string; value: string };

const amountBasisByDocumentType: Record<ProposalDocumentType, ProposalAmountBasis> = {
  invoice: "net",
  receipt: "gross",
};

function rowsForInvoice(totals: InvoiceTotals, rate: TaxRate | undefined): TotalsRow[] {
  const vatPercent = String((rate?.vat_basis_points ?? 0) / 100);
  return [
    { label: messages.totals.rows.net, value: formatCurrency(totals.net) },
    { label: messages.totals.rows.vat(vatPercent), value: formatCurrency(totals.vat) },
    { label: messages.totals.rows.total, value: formatCurrency(totals.total) },
  ];
}

function rowsForReceipt(totals: ReceiptTotals, rate: TaxRate | undefined): TotalsRow[] {
  const withholdingPercent = String((rate?.withholding_basis_points ?? 0) / 100);
  return [
    { label: messages.totals.rows.gross, value: formatCurrency(totals.gross) },
    {
      label: messages.totals.rows.withholding(withholdingPercent),
      value: formatCurrency(totals.withholding),
    },
    { label: messages.totals.rows.liquid, value: formatCurrency(totals.liquid) },
  ];
}

export function buildProposalTotalsView(
  proposal: Proposal,
  rates: TaxRate[],
): { rows: TotalsRow[] } {
  const { items, document_type, amount_basis, tax_year, totals } = proposal;
  const enteredAmount = Math.round(calculateProposalItemsCost(items));
  const rate = rates.find((entry) => entry.year === tax_year);
  const currentTotals = rate
    ? calculateProposalTotals(
        {
          documentType: document_type,
          amountBasis: amount_basis,
          enteredAmount,
          taxYear: tax_year,
        },
        rates,
      )
    : totals;
  const rows =
    "net" in currentTotals
      ? rowsForInvoice(currentTotals, rate)
      : rowsForReceipt(currentTotals, rate);
  return { rows };
}

export function changeProposalDocumentType(
  proposal: Proposal,
  documentType: ProposalDocumentType,
): Proposal {
  const amountBasis = amountBasisByDocumentType[documentType];
  return { ...proposal, document_type: documentType, amount_basis: amountBasis };
}

export function changeProposalAmountBasis(
  proposal: Proposal,
  amountBasis: ProposalAmountBasis,
): Proposal {
  return { ...proposal, amount_basis: amountBasis };
}

export function changeProposalTaxYear(
  proposal: Proposal,
  rates: TaxRate[],
  year: number,
): Proposal {
  const rate = rates.find((entry) => entry.year === year);
  if (!rate) return proposal;
  const { vat_basis_points, withholding_basis_points } = rate;
  return { ...proposal, tax_year: year, vat_basis_points, withholding_basis_points };
}
