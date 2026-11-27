import { beforeEach, describe, expect, it } from "vitest";
import { useEditorStore } from "./editor-store";
import type { Proposal } from "@/features/proposals/types";

function makeProposal(title = "Inicial"): Proposal {
  return {
    id: 7,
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
    items: [{ id: 1, work: "Diseño", hours: 2, hourly_rate: 20_000, cost: 40_000 }],
  };
}

beforeEach(() => {
  useEditorStore.getState().load(makeProposal(), "detalle-7");
});

describe("useEditorStore", () => {
  it("load reinicia todo para una propuesta nueva", () => {
    const store = useEditorStore.getState();
    store.edit({ ...store.proposal, title: "Borrador" });
    store.setRateDraft(1, "abc");
    store.markSaving();
    store.markError("Fallo");

    useEditorStore.getState().load(makeProposal("Otra"), "detalle-8");

    const next = useEditorStore.getState();
    expect(next.proposal.title).toBe("Otra");
    expect(next.rateDrafts).toEqual({});
    expect(next.revision).toBe(0);
    expect(next.saveState).toBe("saved");
    expect(next.errorMessage).toBeNull();
    expect(next.loadedKey).toBe("detalle-8");
  });

  it("edit sube la revisión y reemplaza el borrador", () => {
    const original = useEditorStore.getState().proposal;
    const next = { ...original, title: "Editado" };

    useEditorStore.getState().edit(next);

    expect(useEditorStore.getState().revision).toBe(1);
    expect(useEditorStore.getState().proposal).toEqual(next);
  });

  it("markSaved con revisión vieja no pisa el borrador", () => {
    const initial = useEditorStore.getState().proposal;
    useEditorStore.getState().edit({ ...initial, title: "Borrador" });
    useEditorStore.getState().markSaving();
    const draft = useEditorStore.getState().proposal;

    useEditorStore.getState().markSaved({ ...initial, title: "Guardado viejo" }, 0);

    expect(useEditorStore.getState().proposal).toBe(draft);
    expect(useEditorStore.getState().saveState).toBe("saving");

    useEditorStore.getState().markSaved({ ...initial, title: "Guardado" }, 1);
    expect(useEditorStore.getState().proposal.title).toBe("Guardado");
    expect(useEditorStore.getState().saveState).toBe("saved");
  });

  it("setRateDraft y markSaved limpia los borradores de tarifa", () => {
    useEditorStore.getState().setRateDraft(1, "25000");
    expect(useEditorStore.getState().rateDrafts).toEqual({ 1: "25000" });

    useEditorStore.getState().edit(useEditorStore.getState().proposal);
    useEditorStore.getState().markSaved(useEditorStore.getState().proposal, 1);

    expect(useEditorStore.getState().rateDrafts).toEqual({});
  });

  it("markError respeta la revisión", () => {
    useEditorStore.getState().edit(useEditorStore.getState().proposal);

    useEditorStore.getState().markError("Ya pasó", 0);
    expect(useEditorStore.getState().errorMessage).toBeNull();
    expect(useEditorStore.getState().saveState).toBe("saved");

    useEditorStore.getState().markError("Sigue vigente", 1);
    expect(useEditorStore.getState().errorMessage).toBe("Sigue vigente");
    expect(useEditorStore.getState().saveState).toBe("error");

    useEditorStore.getState().load(makeProposal(), "detalle-7");
    useEditorStore.getState().markError("Sin revisión");
    expect(useEditorStore.getState().errorMessage).toBe("Sin revisión");
  });
});
