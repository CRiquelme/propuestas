import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createHttpDataSource } from "@/features/proposals/api/data-source";
import { useProposalAutosave } from "./use-autosave";
import { useEditorStore } from "@/features/proposals/stores/editor-store";
import type { Proposal } from "@/features/proposals/types";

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

const source = createHttpDataSource("/api");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("carga del borrador del editor", () => {
  it("no actualiza el store mientras se renderiza el editor", () => {
    const load = vi.spyOn(useEditorStore.getState(), "load");
    const client = new QueryClient();

    function Probe() {
      useProposalAutosave(proposal, source);
      return null;
    }

    renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));

    expect(load).not.toHaveBeenCalled();
  });
});
