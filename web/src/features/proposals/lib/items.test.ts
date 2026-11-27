import { describe, expect, it } from "vitest";
import { calculateProposalItemsCost, isCompleteProposalItem } from "./items";
import type { ProposalItem } from "../types";

describe("ítems de propuesta", () => {
  it("conserva filas incompletas sin sumarlas al costo", () => {
    const items: ProposalItem[] = [
      { id: 1, work: "Diseño", hours: null, hourly_rate: 20000, cost: 0 },
      { id: 2, work: "Desarrollo", hours: 3, hourly_rate: 20000, cost: 60000 },
    ];

    expect(items.every((item) => !isCompleteProposalItem(item) || item.work !== null)).toBe(true);
    expect(calculateProposalItemsCost(items)).toBe(60000);
  });

  it("calcula los costos con horas y tarifas enteras", () => {
    const item: ProposalItem = {
      id: 3,
      work: "Diseño",
      hours: 2,
      hourly_rate: 25000,
      cost: 50000,
    };

    expect(isCompleteProposalItem(item)).toBe(true);
    expect(calculateProposalItemsCost([item])).toBe(50000);
  });

  it("no suma horas negativas ni tarifas no positivas", () => {
    const items: ProposalItem[] = [
      { id: 6, work: "Diagnóstico", hours: -5, hourly_rate: 20000, cost: 0 },
      { id: 7, work: "Diagnóstico", hours: 2, hourly_rate: 0, cost: 0 },
    ];

    expect(items.every((item) => !isCompleteProposalItem(item))).toBe(true);
    expect(calculateProposalItemsCost(items)).toBe(0);
  });

  it("no calcula costo para trabajo nulo o compuesto solo por espacios", () => {
    const items: ProposalItem[] = [
      { id: 4, work: null, hours: 2, hourly_rate: 20000, cost: 0 },
      { id: 5, work: "   ", hours: 2, hourly_rate: 20000, cost: 0 },
    ];

    expect(items.every((item) => !isCompleteProposalItem(item))).toBe(true);
    expect(calculateProposalItemsCost(items)).toBe(0);
  });
});
