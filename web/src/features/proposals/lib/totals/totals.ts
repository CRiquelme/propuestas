import type {
  ProposalAmountBasis,
  ProposalDocumentType,
  TaxRate,
} from "@/features/proposals/types";

export type ProposalCalculationInput = {
  documentType: ProposalDocumentType;
  amountBasis: ProposalAmountBasis;
  enteredAmount: number;
  taxYear: number;
};
export type { TaxRate };

function roundHalfUp(numerator: bigint, denominator: bigint): number {
  return Number((numerator * BigInt(2) + denominator) / (BigInt(2) * denominator));
}

export function calculateProposalTotals(input: ProposalCalculationInput, rates: TaxRate[]) {
  const rate = rates.find((entry) => entry.year === input.taxYear);
  if (!rate) throw new Error("El año no tiene tasas configuradas.");
  const amount = BigInt(input.enteredAmount);
  if (input.documentType === "invoice") {
    if (input.amountBasis === "total") {
      const net = roundHalfUp(amount * BigInt(10000), BigInt(10000 + rate.vat_basis_points));
      return { net, vat: input.enteredAmount - net, total: input.enteredAmount };
    }
    const vat = roundHalfUp(amount * BigInt(rate.vat_basis_points), BigInt(10000));
    return { net: input.enteredAmount, vat, total: input.enteredAmount + vat };
  }
  if (input.amountBasis === "liquid") {
    const gross = roundHalfUp(
      amount * BigInt(10000),
      BigInt(10000 - rate.withholding_basis_points),
    );
    return { gross, withholding: gross - input.enteredAmount, liquid: input.enteredAmount };
  }
  const withholding = roundHalfUp(amount * BigInt(rate.withholding_basis_points), BigInt(10000));
  return { gross: input.enteredAmount, withholding, liquid: input.enteredAmount - withholding };
}

export function changeProposalCalculationMode(
  input: ProposalCalculationInput,
  documentType: ProposalDocumentType,
  amountBasis: ProposalAmountBasis,
): ProposalCalculationInput {
  return { ...input, documentType, amountBasis };
}

export function changeProposalTaxYear(
  input: ProposalCalculationInput,
  taxYear: number,
): ProposalCalculationInput {
  return { ...input, taxYear };
}
