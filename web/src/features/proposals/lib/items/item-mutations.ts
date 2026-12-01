import { canAddProposalItem } from "@/features/proposals/lib/items/items";
import type { Proposal, ProposalItem } from "@/types";

export async function addItemToCurrentProposal(
  addItem: (proposal: Proposal) => Promise<ProposalItem>,
  getCurrentProposal: () => Proposal,
  saveProposal: (proposal: Proposal) => void,
): Promise<void> {
  const currentProposal = getCurrentProposal();
  if (!canAddProposalItem(currentProposal.items)) return;
  const item = await addItem(currentProposal);
  const latestProposal = getCurrentProposal();
  saveProposal({ ...latestProposal, items: [...latestProposal.items, item] });
}

export async function removeItemFromCurrentProposal(
  removeItem: () => Promise<void>,
  itemId: number,
  getCurrentProposal: () => Proposal,
  saveProposal: (proposal: Proposal) => void,
): Promise<void> {
  await removeItem();
  const currentProposal = getCurrentProposal();
  saveProposal({
    ...currentProposal,
    items: currentProposal.items.filter((item) => item.id !== itemId),
  });
}
