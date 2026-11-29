import { afterEach, describe, expect, it, vi } from "vitest";
import { getProposals } from "./index";

const proposal = {
  id: 1,
  title: "Nueva propuesta",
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
  items: [{ id: 1, work: null, hours: null, hourly_rate: 20_000, cost: 0 }],
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("contrato del API de propuestas", () => {
  it("devuelve la lista cuando cada propuesta cumple el contrato", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ data: [proposal] })));

    await expect(getProposals("https://api.test")).resolves.toEqual([proposal]);
  });

  it("rechaza una propuesta con totales desconocidos", async () => {
    const invalid = { ...proposal, totals: { total: 0 } };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ data: [invalid] })));

    await expect(getProposals("https://api.test")).rejects.toThrow(
      "Respuesta inesperada del servidor.",
    );
  });
});
