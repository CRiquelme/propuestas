"use client";

import { ProposalEditor } from "@/features/proposals/components/editor/editor";
import type { ProposalEditorProps } from "@/features/proposals/hooks/use-proposal-editor";
import type { Proposal } from "@/features/proposals/types";

type Props = {
  selected: Proposal;
  source: ProposalEditorProps["source"];
  onDeleted: () => void;
};

export function WorkspaceContent({ selected, source, onDeleted }: Props) {
  return (
    <ProposalEditor
      key={selected.id}
      initialProposal={selected}
      source={source}
      onDeleted={onDeleted}
    />
  );
}
