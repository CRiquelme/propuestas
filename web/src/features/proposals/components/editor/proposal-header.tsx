"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { ProposalDataSheet } from "@/features/proposals/components/editor/proposal-data-sheet";
import { ProposalTitle } from "@/features/proposals/components/editor/proposal-title";
import { useProposalHeader } from "@/features/proposals/hooks/use-proposal-header";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { updateProposalField } from "@/features/proposals/lib/proposal-fields";
import type { Proposal } from "@/features/proposals/types";

type Props = {
  proposal: Proposal;
  onChange: (proposal: Proposal) => void;
  onDelete: () => void;
};

export function ProposalHeader({ proposal, onChange, onDelete }: Props) {
  const { editingTitle, dataOpen, startTitleEdit, finishTitleEdit, setDataOpen } =
    useProposalHeader();
  const { title } = proposal;

  return (
    <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <Text variant="eyebrow">{editorCopy.eyebrow}</Text>
        <ProposalTitle
          title={title}
          editing={editingTitle}
          onChange={(value) => {
            onChange(updateProposalField(proposal, "title", value));
          }}
          onStartEdit={startTitleEdit}
          onFinishEdit={finishTitleEdit}
        />
        <Text variant="muted">{editorCopy.pageDescription}</Text>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <ProposalDataSheet
          proposal={proposal}
          open={dataOpen}
          onChange={onChange}
          onOpenChange={setDataOpen}
        />
        <ConfirmDialog
          trigger={
            <Button type="button" variant="destructive">
              {editorCopy.delete.button}
            </Button>
          }
          title={editorCopy.delete.title}
          description={editorCopy.delete.description}
          confirmLabel={editorCopy.delete.confirm}
          variant="destructive"
          onConfirm={onDelete}
        />
      </div>
    </header>
  );
}
