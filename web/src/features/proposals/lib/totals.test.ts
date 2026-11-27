import { describe, expect, it } from "vitest";
import {
  calculateProposalTotals,
  changeProposalCalculationMode,
  changeProposalTaxYear,
} from "./totals";
import type { ProposalCalculationInput, TaxRate } from "./totals";

const taxRates: TaxRate[] = [
  { year: 2026, vat_basis_points: 1900, withholding_basis_points: 1525 },
  { year: 2027, vat_basis_points: 1900, withholding_basis_points: 1600 },
];

describe("totales tributarios de la propuesta", () => {
  it("conserva el importe ingresado al cambiar tipo de documento y base", () => {
    const input: ProposalCalculationInput = {
      documentType: "receipt",
      amountBasis: "gross",
      enteredAmount: 100000,
      taxYear: 2026,
    };

    const changed = changeProposalCalculationMode(input, "invoice", "total");

    expect(changed).toEqual({ ...input, documentType: "invoice", amountBasis: "total" });
    expect(changed.enteredAmount).toBe(100000);
  });

  it("recalcula la Boleta con las tasas del año seleccionado", () => {
    const input: ProposalCalculationInput = {
      documentType: "receipt",
      amountBasis: "gross",
      enteredAmount: 100000,
      taxYear: 2026,
    };
    const updatedYear = changeProposalTaxYear(input, 2027);

    expect(updatedYear.enteredAmount).toBe(100000);
    expect(calculateProposalTotals(updatedYear, taxRates)).toEqual({
      gross: 100000,
      withholding: 16000,
      liquid: 84000,
    });
  });

  it("conserva el importe y recalcula una Factura con IVA incluido", () => {
    const input: ProposalCalculationInput = {
      documentType: "invoice",
      amountBasis: "total",
      enteredAmount: 120005,
      taxYear: 2026,
    };

    expect(calculateProposalTotals(input, taxRates)).toEqual({
      net: 100845,
      vat: 19160,
      total: 120005,
    });
  });
});
