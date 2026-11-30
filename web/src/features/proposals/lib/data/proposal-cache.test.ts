import { describe, expect, it } from "vitest";
import { removeProposalFromList, upsertProposalInList } from "./proposal-cache";
import type { Proposal } from "@/features/proposals/types";

const proposal = (id: number, updated_at: string | null = null): Proposal => ({
  id,
  title: String(id),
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
  items: [],
  updated_at,
});

describe("caché de propuestas", () => {
  it("actualiza una propuesta y conserva el orden por modificación", () => {
    const earlier = proposal(2, "2026-01-01T00:00:00Z");
    const latest = proposal(1, "2026-01-02T00:00:00Z");
    const changed = { ...earlier, title: "Actualizada", updated_at: "2026-01-03T00:00:00Z" };

    expect(upsertProposalInList([latest, earlier], changed)).toEqual([changed, latest]);
  });

  it("quita la propuesta eliminada de la lista", () => {
    expect(removeProposalFromList([proposal(1), proposal(2)], 1)).toEqual([proposal(2)]);
  });
});
