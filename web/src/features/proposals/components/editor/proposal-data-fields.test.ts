import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Proposal } from "@/types";
import { messages } from "@/i18n/es";
import { ProposalDataFields } from "./proposal-data-fields";

function proposal(overrides: Partial<Proposal> = {}): Proposal {
  return {
    id: 1,
    title: "Propuesta de prueba",
    applicant: "Cliente",
    email: "cliente@example.cl",
    description: "Descripción de prueba",
    hourly_rate: 20_000,
    document_type: "invoice",
    amount_basis: "net",
    tax_year: 2026,
    vat_basis_points: 1_900,
    withholding_basis_points: 1_525,
    totals: { net: 0, vat: 0, total: 0 },
    updated_at: null,
    items: [],
    ...overrides,
  };
}

describe("ProposalDataFields", () => {
  it("renderiza los campos del drawer", () => {
    const html = renderToStaticMarkup(
      createElement(ProposalDataFields, { proposal: proposal(), onChange: vi.fn() }),
    );
    expect(html).toContain('id="applicant"');
    expect(html).toContain('id="email"');
    expect(html).toContain('id="description"');
  });

  it("expone mensajes de validacion en el modulo de esquema", async () => {
    const { proposalEmailSchema, proposalApplicantSchema, proposalDescriptionSchema } =
      await import("@/features/proposals/api/schemas/proposal-data");
    expect(proposalEmailSchema.safeParse("abc").success).toBe(false);
    expect(proposalApplicantSchema.safeParse("a".repeat(256)).success).toBe(false);
    expect(proposalDescriptionSchema.safeParse("d".repeat(5001)).success).toBe(false);
    expect(messages.validation.emailInvalid.length).toBeGreaterThan(0);
  });
});
