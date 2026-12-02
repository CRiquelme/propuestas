"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ProposalDataSheet } from "@/features/proposals/components/editor/proposal-data-sheet";
import { ProposalTitle } from "@/features/proposals/components/editor/proposal-title";
import { useProposalHeader } from "@/features/proposals/hooks/use-proposal-header";
import { messages } from "@/i18n/es";
import { WORKSPACE_EDITOR_HEADER_CLASS } from "@/features/proposals/lib/workspace/workspace-layout-classes";
import { updateProposalField } from "@/features/proposals/lib/editor/proposal-fields";
import type { ProposalHeaderProps } from "@/types";

export function ProposalHeader({ proposal, onChange, onDelete }: ProposalHeaderProps) {
  const { editingTitle, dataOpen, startTitleEdit, finishTitleEdit, setDataOpen } =
    useProposalHeader();
  const { title } = proposal;

  return (
    <header className={WORKSPACE_EDITOR_HEADER_CLASS}>
      <div className="flex min-w-0 flex-col gap-1">
        <ProposalTitle
          title={title}
          editing={editingTitle}
          onChange={(value) => {
            onChange(updateProposalField(proposal, "title", value));
          }}
          onStartEdit={startTitleEdit}
          onFinishEdit={finishTitleEdit}
        />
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
              {messages.editor.delete.button}
            </Button>
          }
          title={messages.editor.delete.title}
          description={messages.editor.delete.description}
          confirmLabel={messages.editor.delete.confirm}
          variant="destructive"
          onConfirm={onDelete}
        />
      </div>
    </header>
  );
}
