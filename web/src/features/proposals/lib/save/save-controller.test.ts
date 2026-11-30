import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSaveController } from "@/features/proposals/lib/save-controller";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { INVALID_HOURLY_RATE_MESSAGE } from "@/features/proposals/lib/save/hourly-rate";
import { useEditorStore } from "@/features/proposals/stores/editor-store";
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

function deferred<T>() {
  const resolvers: { resolve: (value: T) => void; reject: (error: unknown) => void } = {
    resolve: () => undefined,
    reject: () => undefined,
  };
  const promise = new Promise<T>((resolve, reject) => {
    resolvers.resolve = resolve;
    resolvers.reject = reject;
  });
  return { promise, resolve: resolvers.resolve, reject: resolvers.reject };
}

async function flush(): Promise<void> {
  for (let tick = 0; tick < 12; tick += 1) await Promise.resolve();
}

beforeEach(() => {
  vi.useFakeTimers();
  useEditorStore.getState().load(makeProposal());
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createSaveController", () => {
  it("dos ediciones seguidas generan un solo guardado con la última", async () => {
    const save = vi.fn((proposal: Proposal) => Promise.resolve(proposal));
    const onSaved = vi.fn();
    const controller = createSaveController(null, { save, onSaved });

    controller.scheduleSave({ ...makeProposal(), title: "Primero" });
    controller.scheduleSave({ ...makeProposal(), title: "Segundo" });

    await vi.advanceTimersByTimeAsync(299);
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);

    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0]?.[0].title).toBe("Segundo");
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(useEditorStore.getState().saveState).toBe("saved");
  });

  it("una respuesta vieja actualiza la caché pero no pisa una edición nueva", async () => {
    const first = deferred<Proposal>();
    const second = deferred<Proposal>();
    const save = vi.fn((proposal: Proposal) => Promise.resolve(proposal));
    save.mockImplementationOnce(() => first.promise);
    save.mockImplementationOnce(() => second.promise);
    const onSaved = vi.fn();
    const controller = createSaveController(null, { save, onSaved });

    controller.scheduleSave({ ...makeProposal(), title: "Viejo" });
    await vi.advanceTimersByTimeAsync(300);
    expect(save).toHaveBeenCalledTimes(1);

    controller.scheduleSave({ ...makeProposal(), title: "Nuevo" });
    first.resolve({ ...makeProposal(), title: "Guardado viejo" });
    await flush();

    expect(useEditorStore.getState().proposal.title).toBe("Nuevo");
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ title: "Guardado viejo" }));

    await vi.advanceTimersByTimeAsync(300);
    expect(save).toHaveBeenCalledTimes(2);
    second.resolve({ ...makeProposal(), title: "Guardado nuevo" });
    await flush();
    expect(useEditorStore.getState().proposal.title).toBe("Guardado nuevo");
    expect(onSaved).toHaveBeenCalledTimes(2);
    expect(onSaved.mock.calls[1]?.[0]).toMatchObject({ title: "Guardado nuevo" });
  });

  it("un valor hora inválido no guarda y muestra el mensaje; luego válido guarda", async () => {
    const save = vi.fn((proposal: Proposal) => Promise.resolve(proposal));
    const controller = createSaveController(null, { save, onSaved: vi.fn() });

    controller.updateHourlyRate(1, "abc");
    await vi.advanceTimersByTimeAsync(300);

    expect(save).not.toHaveBeenCalled();
    expect(useEditorStore.getState().saveState).toBe("error");
    expect(useEditorStore.getState().errorMessage).toBe(INVALID_HOURLY_RATE_MESSAGE);

    controller.updateHourlyRate(1, "15000");
    await vi.advanceTimersByTimeAsync(300);

    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0]?.[0].items[0]?.hourly_rate).toBe(15000);
    expect(useEditorStore.getState().rateDrafts).toEqual({});
    expect(useEditorStore.getState().saveState).toBe("saved");
  });

  it("retrySave reintenta el guardado fallido", async () => {
    const failure = deferred<Proposal>();
    const save = vi.fn((proposal: Proposal) => Promise.resolve(proposal));
    save.mockImplementationOnce(() => failure.promise);
    const onSaved = vi.fn();
    const controller = createSaveController(null, { save, onSaved });

    controller.scheduleSave({ ...makeProposal(), title: "Editado" });
    await vi.advanceTimersByTimeAsync(300);
    failure.reject(new Error("Fallo de red"));
    await flush();

    expect(useEditorStore.getState().saveState).toBe("error");
    expect(useEditorStore.getState().errorMessage).toBe(editorCopy.errors.saveFailed);

    controller.retrySave();
    await flush();

    expect(save).toHaveBeenCalledTimes(2);
    expect(useEditorStore.getState().saveState).toBe("saved");
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it("actualiza la caché aunque la propuesta cambie antes de terminar el guardado", async () => {
    const saved = { ...makeProposal(), title: "Cambio rápido de título" };
    const onSaved = vi.fn();
    useEditorStore.getState().load(makeProposal(), "detalle-7");
    const controller = createSaveController("detalle-7", {
      save: () => Promise.resolve(saved),
      onSaved,
    });

    controller.scheduleSave(saved);
    await vi.advanceTimersByTimeAsync(299);
    useEditorStore.getState().load(makeProposal("Otra"), "detalle-8");
    await vi.advanceTimersByTimeAsync(1);
    await flush();

    expect(onSaved).toHaveBeenCalledWith(saved);
    expect(useEditorStore.getState().proposal.title).toBe("Otra");
  });

  it("cancelPendingSave descarta un guardado que todavía no salió", async () => {
    const save = vi.fn((next: Proposal) => Promise.resolve(next));
    const controller = createSaveController(null, { save, onSaved: vi.fn() });

    controller.scheduleSave({ ...makeProposal(), title: "Editado" });
    await vi.advanceTimersByTimeAsync(299);
    await controller.cancelPendingSave();
    await vi.advanceTimersByTimeAsync(300);

    expect(save).not.toHaveBeenCalled();
  });
});

it("un guardado tardío no reintroduce un ítem ya borrado", async () => {
  const save = vi.fn((next: Proposal) => Promise.resolve(next));
  const controller = createSaveController(null, { save, onSaved: vi.fn() });
  const removed = { id: 11, work: "Ítem temporal", hours: null, hourly_rate: 20_000, cost: 0 };
  const kept = { id: 12, work: null, hours: null, hourly_rate: 20_000, cost: 0 };

  controller.scheduleSave({ ...makeProposal(), items: [removed, kept] });
  await vi.advanceTimersByTimeAsync(299);
  controller.removeDraftItem(11);
  await controller.cancelPendingSave();

  controller.scheduleSave({ ...makeProposal(), items: [removed, kept] });
  await vi.advanceTimersByTimeAsync(300);
  await flush();

  expect(save).toHaveBeenCalledTimes(1);
  expect(save.mock.calls[0]?.[0].items.map((item) => item.id)).toEqual([12]);
  expect(useEditorStore.getState().proposal.items.map((item) => item.id)).toEqual([12]);
});
