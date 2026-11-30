import { describe, expect, it } from "vitest";
import {
  calculateItemCost,
  calculateProposalItemsCost,
  isCompleteProposalItem,
  parseItemHours,
} from "./items";
import type { ProposalItem } from "@/features/proposals/types";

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

  it("calcula el costo de un solo ítem con los mismos requisitos", () => {
    expect(calculateItemCost({ work: "Diseño", hours: 4, hourly_rate: 25000 })).toBe(100000);
    expect(calculateItemCost({ work: "   ", hours: 4, hourly_rate: 25000 })).toBe(0);
    expect(calculateItemCost({ work: "Diseño", hours: null, hourly_rate: 25000 })).toBe(0);
    expect(calculateItemCost({ work: "Diseño", hours: 4, hourly_rate: 0 })).toBe(0);
  });

  it("interpreta horas vacías como nulas e ignora valores no enteros", () => {
    expect(parseItemHours("")).toBeNull();
    expect(parseItemHours("8")).toBe(8);
    expect(parseItemHours("2.5")).toBeUndefined();
    expect(parseItemHours("abc")).toBeUndefined();
  });
});
