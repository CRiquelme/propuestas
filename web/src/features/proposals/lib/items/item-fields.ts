import { messages } from "@/i18n/es";
import { parseItemHours } from "@/features/proposals/lib/items/items";
import { formatCurrency, parseClpInteger } from "@/shared/format/format";
import type { InputChangeEvent, ItemColumnHandlers, ProposalItem } from "@/types";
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
  return rates[id] ?? formatCurrency(hourlyRate);
}

export function normalizeRateInput(value: string): string {
  if (value.trim() === "") return "";
  const amount = parseClpInteger(value);
  return amount === null ? "" : formatCurrency(amount);
}

export function workUpdate(value: string): string | null {
  return value || null;
}

export function hoursUpdate(raw: string): number | null | undefined {
  return parseItemHours(raw);
}

export function itemRemoveLabel(work: string | null): string {
  return messages.proposals.items.removeLabel(work);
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
      onRateChange(id, normalizeRateInput(event.currentTarget.value));
    },
    remove: (item: ProposalItem) => () => {
      onRemove(item);
    },
  };
}
