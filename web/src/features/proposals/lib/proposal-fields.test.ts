import { describe, expect, it } from "vitest";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { fieldValue, headerToggleLabel, updateProposalField } from "./proposal-fields";
import type { Proposal } from "@/features/proposals/types";

function proposalWith(title = "Propuesta"): Proposal {
  return {
    id: 1,
    title,
    applicant: null,
    email: null,
    description: null,
    hourly_rate: 20_000,
    document_type: "invoice",
    amount_basis: "net",
    tax_year: 2026,
    vat_basis_points: 1_900,
    withholding_basis_points: 1_525,
    totals: { net: 0, vat: 0, total: 0 },
    updated_at: null,
    items: [],
  };
}

describe("fieldValue", () => {
  it("devuelve una cadena vacía para nulo y conserva lo escrito", () => {
    expect(fieldValue(null)).toBe("");
    expect(fieldValue("")).toBe("");
    expect(fieldValue("Solicitante")).toBe("Solicitante");
  });
});

describe("updateProposalField", () => {
  it("guarda el título tal cual, incluso vacío", () => {
    const updated = updateProposalField(proposalWith(), "title", "");
    expect(updated.title).toBe("");
  });

  it("convierte en null los campos opcionales vacíos", () => {
    const updated = updateProposalField(proposalWith(), "applicant", "");
    expect(updated.applicant).toBeNull();
    expect(updated.email).toBeNull();
    expect(updated.description).toBeNull();
  });

  it("actualiza solo el campo indicado sin mutar la propuesta", () => {
    const original = proposalWith();
    const updated = updateProposalField(original, "email", "correo@example.cl");
    expect(updated.email).toBe("correo@example.cl");
    expect(updated.title).toBe(original.title);
    expect(original.email).toBeNull();
  });
});

describe("headerToggleLabel", () => {
  it("toma la etiqueta del copy según el estado expandido", () => {
    expect(headerToggleLabel(true)).toBe(editorCopy.header.hide);
    expect(headerToggleLabel(false)).toBe(editorCopy.header.show);
  });
});
