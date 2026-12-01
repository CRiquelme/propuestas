import type { ChangeEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import type { ItemColumnHandlers, ProposalItem } from "@/types";
import { formatCurrency } from "@/shared/format/format";
import {
  createItemHandlers,
  hoursUpdate,
  itemHoursValue,
  itemRateValue,
  itemRemoveLabel,
  itemWorkValue,
  normalizeRateInput,
  workUpdate,
} from "./item-fields";

const item: ProposalItem = {
  id: 7,
  work: "Diseño",
  hours: 3,
  hourly_rate: 20000,
  cost: 60000,
};

function inputEvent(value: string): ChangeEvent<HTMLInputElement> {
  return { currentTarget: { value } } as ChangeEvent<HTMLInputElement>;
}

describe("item-fields", () => {
  it("normaliza los valores que pinta una fila", () => {
    expect(itemWorkValue(null)).toBe("");
    expect(itemWorkValue("Diseño")).toBe("Diseño");
    expect(itemHoursValue(null)).toBe("");
    expect(itemHoursValue(5)).toBe("5");
    expect(itemRateValue({}, 7, 20000)).toBe(formatCurrency(20000));
    expect(itemRateValue({ 7: formatCurrency(15000) }, 7, 20000)).toBe(formatCurrency(15000));
  });

  it("enmascara el valor hora al escribir o pegar", () => {
    expect(normalizeRateInput("20000")).toBe(formatCurrency(20000));
    expect(normalizeRateInput("20.000")).toBe(formatCurrency(20000));
    expect(normalizeRateInput("$20.000")).toBe(formatCurrency(20000));
    expect(normalizeRateInput("")).toBe("");
    expect(normalizeRateInput("abc")).toBe("");
  });

  it("convierte la edición de trabajo y de horas", () => {
    expect(workUpdate("Diseño")).toBe("Diseño");
    expect(workUpdate("")).toBeNull();
    expect(hoursUpdate("")).toBeNull();
    expect(hoursUpdate("4")).toBe(4);
    expect(hoursUpdate("1.5")).toBeUndefined();
  });

  it("toma la etiqueta de quitar del copy de ítems", () => {
    expect(itemRemoveLabel(" Diseño ")).toBe("Quitar ítem: Diseño");
    expect(itemRemoveLabel(null)).toBe("Quitar ítem: sin descripción");
  });

  it("construye handlers que solo notifican los cambios válidos", () => {
    const onItemChange = vi.fn();
    const onRateChange = vi.fn();
    const onRemove = vi.fn();
    const handlers: ItemColumnHandlers = {
      rates: { 7: formatCurrency(15000) },
      onItemChange,
      onRateChange,
      onRemove,
    };
    const fields = createItemHandlers(handlers);

    fields.work(7)(inputEvent("Redacción"));
    expect(onItemChange).toHaveBeenLastCalledWith(7, { work: "Redacción" });
    fields.work(7)(inputEvent(""));
    expect(onItemChange).toHaveBeenLastCalledWith(7, { work: null });

    fields.hours(7)(inputEvent("8"));
    expect(onItemChange).toHaveBeenLastCalledWith(7, { hours: 8 });
    fields.hours(7)(inputEvent(""));
    expect(onItemChange).toHaveBeenLastCalledWith(7, { hours: null });
    const calls = onItemChange.mock.calls.length;
    fields.hours(7)(inputEvent("2.5"));
    expect(onItemChange).toHaveBeenCalledTimes(calls);

    fields.rate(7)(inputEvent("18000"));
    expect(onRateChange).toHaveBeenCalledWith(7, formatCurrency(18000));
    fields.remove(item)();
    expect(onRemove).toHaveBeenCalledWith(item);
  });
});
