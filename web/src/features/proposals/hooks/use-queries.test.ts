import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createHttpDataSource } from "@/features/proposals/api/data-source";
import {
  proposalListQueryOptions,
  proposalQueryOptions,
  taxRatesQueryOptions,
} from "./use-queries";
import type { Proposal, TaxRate } from "@/features/proposals/types";

const source = createHttpDataSource("/api");
const proposal: Proposal = {
  id: 7,
  title: "Inicial",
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

const rates: TaxRate[] = [{ year: 2026, vat_basis_points: 1_900, withholding_basis_points: 1_525 }];

const clients: QueryClient[] = [];

afterEach(() => {
  clients.splice(0).forEach((client) => {
    client.clear();
  });
  vi.unstubAllGlobals();
});

describe("opciones de consulta", () => {
  it("usa las propuestas iniciales del servidor sin pedirlas de nuevo al montar", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const client = new QueryClient();
    clients.push(client);

    await expect(client.query(proposalListQueryOptions(source, [proposal]))).resolves.toEqual([
      proposal,
    ]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("conserva datos iniciales para detalle y tasas", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const client = new QueryClient();
    clients.push(client);

    await expect(
      client.query(proposalQueryOptions(source, proposal.id, proposal)),
    ).resolves.toEqual(proposal);
    await expect(client.query(taxRatesQueryOptions(source, rates))).resolves.toEqual(rates);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("separa la caché de detalle por propuesta", () => {
    const other = { ...proposal, id: 8 };
    expect(proposalQueryOptions(source, proposal.id, proposal).queryKey).not.toEqual(
      proposalQueryOptions(source, other.id, other).queryKey,
    );
  });
});
