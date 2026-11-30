import { describe, expect, it } from "vitest";
import {
  buildProposalTotalsView,
  changeProposalAmountBasis,
  changeProposalDocumentType,
  changeProposalTaxYear,
} from "./totals-view";
import type { Proposal, TaxRate } from "@/features/proposals/types";

const rates: TaxRate[] = [
  { year: 2026, vat_basis_points: 1900, withholding_basis_points: 1525 },
  { year: 2027, vat_basis_points: 1900, withholding_basis_points: 1600 },
];

function makeProposal(overrides: Partial<Proposal> = {}): Proposal {
  return {
    id: 1,
    title: "Propuesta",
    applicant: null,
    email: null,
    description: null,
    hourly_rate: 20000,
    document_type: "invoice",
    amount_basis: "net",
    tax_year: 2026,
    vat_basis_points: 1900,
    withholding_basis_points: 1525,
    totals: { net: 0, vat: 0, total: 0 },
    updated_at: null,
    items: [{ id: 1, work: "Trabajo", hours: 5, hourly_rate: 20000, cost: 100000 }],
    ...overrides,
  };
}

describe("vista de totales de la propuesta", () => {
  it("prepara las filas de una factura con las tasas del año", () => {
    expect(buildProposalTotalsView(makeProposal(), rates)).toEqual({
      rows: [
        { label: "Neto", value: "$100.000" },
        { label: "IVA (19%)", value: "$19.000" },
        { label: "Total", value: "$119.000" },
      ],
    });
  });

  it("prepara las filas de una boleta con la retención del año", () => {
    const proposal = makeProposal({ document_type: "receipt", amount_basis: "gross" });

    expect(buildProposalTotalsView(proposal, rates)).toEqual({
      rows: [
        { label: "Bruto", value: "$100.000" },
        { label: "Retención (15.25%)", value: "$15.250" },
        { label: "Líquido", value: "$84.750" },
      ],
    });
  });

  it("usa los totales guardados cuando el año no tiene tasas", () => {
    const proposal = makeProposal({
      tax_year: 2030,
      totals: { net: 10, vat: 1, total: 11 },
    });

    expect(buildProposalTotalsView(proposal, rates)).toEqual({
      rows: [
        { label: "Neto", value: "$10" },
        { label: "IVA (0%)", value: "$1" },
        { label: "Total", value: "$11" },
      ],
    });
  });

  it("ajusta la base al cambiar el tipo de documento", () => {
    expect(changeProposalDocumentType(makeProposal(), "receipt")).toMatchObject({
      document_type: "receipt",
      amount_basis: "gross",
    });
    expect(changeProposalDocumentType(makeProposal(), "invoice")).toMatchObject({
      document_type: "invoice",
      amount_basis: "net",
    });
  });

  it("cambia la base del monto sin alterar los ítems", () => {
    const proposal = makeProposal();
    const changed = changeProposalAmountBasis(proposal, "total");

    expect(changed.amount_basis).toBe("total");
    expect(changed.items).toBe(proposal.items);
  });

  it("actualiza las tasas al cambiar el año y ignora años sin tasas", () => {
    const proposal = makeProposal();
    const changed = changeProposalTaxYear(proposal, rates, 2027);

    expect(changed).toMatchObject({
      tax_year: 2027,
      vat_basis_points: 1900,
      withholding_basis_points: 1600,
    });
    expect(changeProposalTaxYear(proposal, rates, 2030)).toBe(proposal);
  });
});
