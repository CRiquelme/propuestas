import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ProposalEditor } from "./editor";

vi.mock("@/features/proposals/hooks/use-proposal-editor", () => ({
  useProposalEditor: () => ({
    proposal: { id: 1, title: "Propuesta", items: [] },
    rateDrafts: {},
    saveState: "saved",
    errorMessage: null,
    taxRates: [],
    updateProposal: () => {},
    updateItem: () => {},
    updateHourlyRate: () => {},
    addItem: () => {},
    removeItem: () => {},
    retrySave: () => {},
    deleteProposal: () => {},
  }),
}));

vi.mock("@/features/proposals/components/editor/proposal-header", () => ({
  ProposalHeader: () => null,
}));
vi.mock("@/features/proposals/components/items/items-table", () => ({
  ProposalItemsTable: () => null,
}));
vi.mock("@/features/proposals/components/totals/totals-panel", () => ({
  ProposalTotalsPanel: () => null,
}));
vi.mock("@/features/proposals/components/editor/save-status", () => ({
  SaveStatus: () => null,
}));

describe("ProposalEditor", () => {
  it("pinta el contenido directo, sin Card alrededor", () => {
    const html = renderToStaticMarkup(
      createElement(ProposalEditor, {
        initialProposal: {} as never,
        source: {} as never,
        onDeleted: () => {},
      }),
    );

    expect(html).toContain("flex flex-col gap-6");
    expect(html).not.toContain('data-slot="card"');
    expect(html).not.toContain('data-slot="card-content"');
  });
});
