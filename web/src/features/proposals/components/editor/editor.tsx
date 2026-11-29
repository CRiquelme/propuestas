"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ProposalHeader } from "@/features/proposals/components/editor/proposal-header";
import { ProposalItemsTable } from "@/features/proposals/components/items/items-table";
import { SaveStatus } from "@/features/proposals/components/editor/save-status";
import { ProposalTotalsPanel } from "@/features/proposals/components/totals/totals-panel";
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
          <ProposalHeader proposal={proposal} onChange={updateProposal} onDelete={deleteProposal} />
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
