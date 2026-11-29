"use client";

import { ProposalEditor } from "@/features/proposals/components/editor/editor";
import type { WorkspaceContentProps } from "@/features/proposals/types";

export function WorkspaceContent({ selected, source, onDeleted }: WorkspaceContentProps) {
  return (
    <ProposalEditor
      key={selected.id}
      initialProposal={selected}
      source={source}
      onDeleted={onDeleted}
    />
  );
}
