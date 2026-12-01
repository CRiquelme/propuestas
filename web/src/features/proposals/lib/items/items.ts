import type { ItemCostInput, ProposalItem } from "@/types";
export function isCompleteProposalItem(item: ProposalItem): boolean {
  return (
    item.work !== null &&
    item.work.trim().length > 0 &&
    item.hours !== null &&
    item.hours > 0 &&
    item.hourly_rate > 0
  );
}

/** Vacío: sin trabajo y sin horas útiles. El hourly_rate por defecto no cuenta. */
export function isEmptyProposalItem(item: ProposalItem): boolean {
  const workEmpty = item.work === null || item.work.trim().length === 0;
  const hoursEmpty = item.hours === null || item.hours <= 0;
  return workEmpty && hoursEmpty;
}

export function canAddProposalItem(items: readonly ProposalItem[]): boolean {
  return !items.some(isEmptyProposalItem);
}

export function calculateItemCost({ work, hours, hourly_rate }: ItemCostInput): number {
  if (
    work === null ||
    work.trim().length === 0 ||
    hours === null ||
    hours <= 0 ||
    hourly_rate <= 0
  ) {
    return 0;
  }
  return hours * hourly_rate;
}

export function parseItemHours(value: string): number | null | undefined {
  if (value === "") return null;
  const hours = Number(value);
  return Number.isInteger(hours) ? hours : undefined;
}

export function calculateProposalItemsCost(items: ProposalItem[]): number {
  return items.reduce((total, item) => total + calculateItemCost(item), 0);
}
