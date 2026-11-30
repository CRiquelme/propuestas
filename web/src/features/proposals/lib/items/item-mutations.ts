import type { Proposal, ProposalItem } from "@/features/proposals/types";

export async function addItemToCurrentProposal(
  addItem: (proposal: Proposal) => Promise<ProposalItem>,
  getCurrentProposal: () => Proposal,
  saveProposal: (proposal: Proposal) => void,
): Promise<void> {
  const item = await addItem(getCurrentProposal());
  const currentProposal = getCurrentProposal();
  saveProposal({ ...currentProposal, items: [...currentProposal.items, item] });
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
