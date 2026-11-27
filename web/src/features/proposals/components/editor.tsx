"use client";

import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ProposalHeader } from "@/features/proposals/components/header";
import { ProposalItemsTable } from "@/features/proposals/components/items-table";
import { SaveStatus } from "@/features/proposals/components/save-status";
import { ProposalTotalsPanel } from "@/features/proposals/components/totals-panel";
import { useProposalEditor, type ProposalEditorProps } from "@/features/proposals/hooks/use-proposal-editor";

export function ProposalEditor({ initialProposal, source, onDeleted }: ProposalEditorProps) {
  const editor = useProposalEditor({ initialProposal, source, onDeleted });

  return <div className="flex flex-col gap-8">
    <header className="flex flex-col gap-2"><p className="text-sm font-medium text-muted-foreground">Propuesta</p><h2 className="text-3xl font-semibold tracking-tight">{editor.proposal.title || "Nueva propuesta"}</h2></header>
    <section className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
      <ProposalHeader proposal={editor.proposal} expanded={editor.headerExpanded} onToggle={editor.toggleHeader} onChange={editor.updateProposal} />
      <ProposalItemsTable items={editor.proposal.items} rates={editor.rateDrafts} onItemChange={editor.updateItem} onRateChange={editor.updateHourlyRate} onAdd={editor.addItem} onRemove={editor.removeItem} />
      <ProposalTotalsPanel proposal={editor.proposal} rates={editor.taxRates} onChange={editor.updateProposal} />
      <div className="flex items-center justify-between gap-3">
        <SaveStatus state={editor.saveState} error={editor.errorMessage} onRetry={editor.retrySave} />
        <AlertDialog>
          <AlertDialogTrigger asChild><Button type="button" variant="destructive">Eliminar propuesta</Button></AlertDialogTrigger>
          <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar esta propuesta?</AlertDialogTitle><AlertDialogDescription>Se eliminarán también sus ítems. Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={editor.deleteProposal}>Eliminar</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </section>
  </div>;
}
