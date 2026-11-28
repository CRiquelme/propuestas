"use client";

import { Text } from "@/components/text";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProposalHeader } from "@/features/proposals/components/editor/proposal-header";
import { ProposalItemsTable } from "@/features/proposals/components/items/items-table";
import { SaveStatus } from "@/features/proposals/components/editor/save-status";
import { ProposalTotalsPanel } from "@/features/proposals/components/totals/totals-panel";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { proposalTitle } from "@/features/proposals/lib/proposal-title";
import {
  useProposalEditor,
  type ProposalEditorProps,
} from "@/features/proposals/hooks/use-proposal-editor";

export function ProposalEditor({ initialProposal, source, onDeleted }: ProposalEditorProps) {
  const {
    proposal,
    rateDrafts,
    saveState,
    errorMessage,
    taxRates,
    headerExpanded,
    toggleHeader,
    updateProposal,
    updateItem,
    updateHourlyRate,
    addItem,
    removeItem,
    retrySave,
    deleteProposal,
  } = useProposalEditor({ initialProposal, source, onDeleted });

  return (
    <div className="flex flex-col gap-6">
      <Card className="shadow-none">
        <CardContent className="flex flex-col gap-6 pt-6">
          <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1">
              <Text variant="eyebrow">{editorCopy.eyebrow}</Text>
              <Text as="h2" variant="title">
                {proposalTitle(proposal.title)}
              </Text>
              <Text variant="muted">{editorCopy.pageDescription}</Text>
            </div>
            <div className="shrink-0">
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
                onConfirm={deleteProposal}
              />
            </div>
          </header>
          <ProposalHeader
            proposal={proposal}
            expanded={headerExpanded}
            onToggle={toggleHeader}
            onChange={updateProposal}
          />
          <ProposalItemsTable
            items={proposal.items}
            rates={rateDrafts}
            onItemChange={updateItem}
            onRateChange={updateHourlyRate}
            onAdd={addItem}
            onRemove={removeItem}
          />
          <ProposalTotalsPanel proposal={proposal} rates={taxRates} onChange={updateProposal} />
          <div className="flex items-center justify-between gap-3 border-t pt-4">
            <SaveStatus state={saveState} error={errorMessage} onRetry={retrySave} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
