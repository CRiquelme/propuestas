"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProposalHeader } from "@/features/proposals/components/header";
import { ProposalItemsTable } from "@/features/proposals/components/items-table";
import { SaveStatus } from "@/features/proposals/components/save-status";
import { ProposalTotalsPanel } from "@/features/proposals/components/totals-panel";
import {
  useProposalEditor,
  type ProposalEditorProps,
} from "@/features/proposals/hooks/use-proposal-editor";

export function ProposalEditor({ initialProposal, source, onDeleted }: ProposalEditorProps) {
  const editor = useProposalEditor({ initialProposal, source, onDeleted });

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">Propuesta</p>
        <h2 className="text-3xl font-semibold tracking-tight">
          {editor.proposal.title || "Nueva propuesta"}
        </h2>
      </header>
      <Card>
        <CardContent className="flex flex-col gap-6">
          <ProposalHeader
            proposal={editor.proposal}
            expanded={editor.headerExpanded}
            onToggle={editor.toggleHeader}
            onChange={editor.updateProposal}
          />
          <ProposalItemsTable
            items={editor.proposal.items}
            rates={editor.rateDrafts}
            onItemChange={editor.updateItem}
            onRateChange={editor.updateHourlyRate}
            onAdd={editor.addItem}
            onRemove={editor.removeItem}
          />
          <ProposalTotalsPanel
            proposal={editor.proposal}
            rates={editor.taxRates}
            onChange={editor.updateProposal}
          />
          <div className="flex items-center justify-between gap-3">
            <SaveStatus
              state={editor.saveState}
              error={editor.errorMessage}
              onRetry={editor.retrySave}
            />
            <ConfirmDialog
              trigger={
                <Button type="button" variant="destructive">
                  Eliminar propuesta
                </Button>
              }
              title="¿Eliminar esta propuesta?"
              description="Se eliminarán también sus ítems. Esta acción no se puede deshacer."
              confirmLabel="Eliminar"
              variant="destructive"
              onConfirm={editor.deleteProposal}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
