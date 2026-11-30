import { beforeEach, describe, expect, it } from "vitest";
import { createHttpDataSource } from "@/features/proposals/api/data-source";
import { editorDraftKey, loadEditorDraft } from "./editor-draft";
import { useEditorStore } from "@/features/proposals/stores/editor-store";
import type { Proposal } from "@/features/proposals/types";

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

beforeEach(() => {
  useEditorStore.getState().load({ ...proposal, title: "Otra" });
});

describe("loadEditorDraft", () => {
  it("carga la propuesta con la clave de detalle de la fuente", () => {
    loadEditorDraft(proposal, source);

    expect(useEditorStore.getState().loadedKey).toBe(editorDraftKey(source, proposal.id));
    expect(useEditorStore.getState().proposal.title).toBe("Inicial");
  });

  it("no recarga un borrador ya cargado", () => {
    loadEditorDraft(proposal, source);
    useEditorStore.getState().edit({ ...proposal, title: "Editado" });

    loadEditorDraft(proposal, source);

    expect(useEditorStore.getState().proposal.title).toBe("Editado");
  });
});
