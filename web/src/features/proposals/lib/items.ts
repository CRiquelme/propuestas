import type { ProposalItem } from "@/features/proposals/types";

export function isCompleteProposalItem(item: ProposalItem): boolean {
  return (
    item.work !== null &&
    item.work.trim().length > 0 &&
    item.hours !== null &&
    item.hours > 0 &&
    item.hourly_rate > 0
  );
}

export function calculateProposalItemsCost(items: ProposalItem[]): number {
  return items.reduce((total, item) => {
    if (!isCompleteProposalItem(item) || item.hours === null) return total;
    return total + item.hours * item.hourly_rate;
  }, 0);
}
