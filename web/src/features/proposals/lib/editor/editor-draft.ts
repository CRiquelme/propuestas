import type { ProposalDataSource } from "@/features/proposals/api/data-source";
import { useEditorStore } from "@/features/proposals/stores/editor-store";
import type { Proposal } from "@/features/proposals/types";

export function editorDraftKey(source: ProposalDataSource, proposalId: number): string {
  return JSON.stringify(source.keys.detail(proposalId));
}

export function loadEditorDraft(proposal: Proposal, source: ProposalDataSource): void {
  const key = editorDraftKey(source, proposal.id);
  if (useEditorStore.getState().loadedKey === key) return;
  useEditorStore.getState().load(proposal, key);
}
