"use client";

import { ProposalEditor } from "@/features/proposals/components/editor/editor";
import { WorkspaceEmpty } from "@/features/proposals/components/workspace/workspace-empty";
import type { ProposalEditorProps } from "@/features/proposals/hooks/use-proposal-editor";
import type { Proposal } from "@/features/proposals/types";

type Props = {
  selected: Proposal | null;
  source: ProposalEditorProps["source"];
  emptyTitle: string;
  showCreateError: boolean;
  onDeleted: () => void;
};

export function WorkspaceContent({
  selected,
  source,
  emptyTitle,
  showCreateError,
  onDeleted,
}: Props) {
  if (selected === null) {
    return <WorkspaceEmpty title={emptyTitle} showCreateError={showCreateError} />;
  }

  return (
    <ProposalEditor
      key={selected.id}
      initialProposal={selected}
      source={source}
      onDeleted={onDeleted}
    />
  );
}
