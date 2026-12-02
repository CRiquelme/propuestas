"use client";

import { ProposalHeader } from "@/features/proposals/components/editor/proposal-header";
import { ProposalItemsTable } from "@/features/proposals/components/items/items-table";
import { SaveStatus } from "@/features/proposals/components/editor/save-status";
import { ProposalTotalsPanel } from "@/features/proposals/components/totals/totals-panel";
import { useProposalEditor } from "@/features/proposals/hooks/use-proposal-editor";
import {
  WORKSPACE_EDITOR_CLASS,
  WORKSPACE_SAVE_ROW_CLASS,
} from "@/features/proposals/lib/workspace/workspace-layout-classes";
import type { ProposalEditorProps } from "@/types";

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
    <div className={WORKSPACE_EDITOR_CLASS}>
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
      <div className={WORKSPACE_SAVE_ROW_CLASS}>
        <SaveStatus state={saveState} error={errorMessage} onRetry={retrySave} />
      </div>
    </div>
  );
}
