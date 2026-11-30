import type { Proposal } from "@/features/proposals/types";

export function upsertProposalInList(
  proposals: Proposal[] | undefined,
  updated: Proposal,
): Proposal[] {
  return [...(proposals ?? []).filter((proposal) => proposal.id !== updated.id), updated].sort(
    (left, right) =>
      (right.updated_at ?? "").localeCompare(left.updated_at ?? "") || right.id - left.id,
  );
}

export function removeProposalFromList(
  proposals: Proposal[] | undefined,
  proposalId: number,
): Proposal[] {
  return (proposals ?? []).filter((proposal) => proposal.id !== proposalId);
}
