import type { ChangeEvent } from "react";
import { itemsCopy } from "@/features/proposals/lib/copy/items";
import { parseItemHours } from "@/features/proposals/lib/items/items";
import type { ItemColumnHandlers, ProposalItem } from "@/features/proposals/types";

type InputChangeEvent = ChangeEvent<HTMLInputElement>;

export function itemWorkValue(work: string | null): string {
  return work ?? "";
}

export function itemHoursValue(hours: number | null): string {
  return hours === null ? "" : String(hours);
}

export function itemRateValue(
  rates: Record<number, string>,
  id: number,
  hourlyRate: number,
): string {
  return rates[id] ?? String(hourlyRate);
}

export function workUpdate(value: string): string | null {
  return value || null;
}

export function hoursUpdate(raw: string): number | null | undefined {
  return parseItemHours(raw);
}

export function itemRemoveLabel(work: string | null): string {
  return itemsCopy.removeLabel(work);
}

export function createItemHandlers({ onItemChange, onRateChange, onRemove }: ItemColumnHandlers) {
  return {
    work: (id: number) => (event: InputChangeEvent) => {
      onItemChange(id, { work: workUpdate(event.currentTarget.value) });
    },
    hours: (id: number) => (event: InputChangeEvent) => {
      const hours = hoursUpdate(event.currentTarget.value);
      if (hours !== undefined) onItemChange(id, { hours });
    },
    rate: (id: number) => (event: InputChangeEvent) => {
      onRateChange(id, event.currentTarget.value);
    },
    remove: (item: ProposalItem) => () => {
      onRemove(item);
    },
  };
}
