import { describe, expect, it } from "vitest";
import { calculateProposalItemsCost, isCompleteProposalItem } from "./proposal-items";
import type { ProposalItem } from "./proposal-types";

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
});