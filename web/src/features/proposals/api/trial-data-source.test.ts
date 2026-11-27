import { describe, expect, it, vi } from "vitest";
import { createTrialDataSource } from "./trial-data-source";
import type { Proposal } from "@/features/proposals/types";

async function firstProposal(source: ReturnType<typeof createTrialDataSource>): Promise<Proposal> {
  const created = await source.create();
  const current = await source.get(created.id);
  return current;
}

describe("fuente en memoria del modo prueba", () => {
  it("crea una propuesta con un ítem inicial sin pedir nada a la red", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const source = createTrialDataSource();
    const proposal = await firstProposal(source);

    expect(proposal.title).toBe("Nueva propuesta");
    expect(proposal.items).toHaveLength(1);
    expect(proposal.items[0]).toMatchObject({ work: null, hours: null, cost: 0 });
    expect(await source.list()).toEqual([proposal]);
    expect(fetch).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("edita ítems y recalcula costo y totales", async () => {
    const source = createTrialDataSource();
    const proposal = await firstProposal(source);
    const item = await source.addItem(proposal);
    const updated = await source.update({
      ...proposal,
      title: "Cotización de prueba",
      items: [{ ...item, work: "Diagnóstico", hours: 3, hourly_rate: 20_000 }],
    });

    expect(updated.title).toBe("Cotización de prueba");
    expect(updated.items[0]).toMatchObject({
      work: "Diagnóstico",
      hours: 3,
      hourly_rate: 20_000,
      cost: 60_000,
    });
    expect(updated.totals).toEqual({ net: 60_000, vat: 11_400, total: 71_400 });
    expect((await source.get(updated.id)).items).toEqual(updated.items);
  });

  it("calcula boleta en líquido y borra ítems y propuestas", async () => {
    const source = createTrialDataSource();
    const proposal = await firstProposal(source);
    const item = await source.addItem(proposal);
    const updated = await source.update({
      ...proposal,
      document_type: "receipt",
      amount_basis: "liquid",
      items: [{ ...item, work: "Asesoría", hours: 1, hourly_rate: 100_000 }],
    });

    expect(updated.totals).toEqual({ gross: 117_994, withholding: 17_994, liquid: 100_000 });
    await source.removeItem(updated.id, item.id);
    expect((await source.get(updated.id)).items).toEqual([]);
    await source.remove(updated.id);
    expect(await source.list()).toEqual([]);
  });

  it("ignora horas negativas en costos y totales", async () => {
    const source = createTrialDataSource();
    const proposal = await firstProposal(source);
    const item = await source.addItem(proposal);
    const updated = await source.update({
      ...proposal,
      items: [{ ...item, work: "Diagnóstico", hours: -5, hourly_rate: 20_000 }],
    });

    expect(updated.items[0]).toMatchObject({ hours: -5, cost: 0 });
    expect(updated.totals).toEqual({ net: 0, vat: 0, total: 0 });
  });

  it("mantiene fuentes distintas aisladas entre sí", async () => {
    const first = createTrialDataSource();
    const second = createTrialDataSource();
    const one = await first.create();
    const two = await second.create();

    expect(one.id).toBe(1);
    expect(two.id).toBe(1);
    expect(await first.list()).toHaveLength(1);
    expect(await second.list()).toHaveLength(1);
    expect(first.keys.all).not.toEqual(second.keys.all);
  });
});
