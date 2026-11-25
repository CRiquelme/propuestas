"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { createProposal, addProposalItem, deleteProposal, removeProposalItem } from "@/features/proposals/api";
import { addItemToCurrentProposal, removeItemFromCurrentProposal } from "@/features/proposals/lib/item-mutations";
import { ProposalHeader } from "@/features/proposals/components/header";
import { ProposalItemsTable } from "@/features/proposals/components/items-table";
import { ProposalSidebar } from "@/features/proposals/components/sidebar";
import { useProposalAutosave } from "@/features/proposals/hooks/use-autosave";
import { SaveStatus } from "@/features/proposals/components/save-status";
import { ProposalTotalsPanel } from "@/features/proposals/components/totals-panel";
import type { Proposal, ProposalItem, TaxRate } from "@/features/proposals/types";

type ProposalEditorProps = { initialProposal: Proposal; initialProposals: Proposal[]; apiBaseUrl: string; initialTaxRates: TaxRate[] };

export function ProposalEditor({ initialProposal, initialProposals, apiBaseUrl, initialTaxRates }: ProposalEditorProps) {
  const router = useRouter();
  const [proposals, setProposals] = useState(initialProposals);
  const [headerExpanded, setHeaderExpanded] = useState(false);
  const editor = useProposalAutosave(initialProposal, apiBaseUrl, (saved) => {
    setProposals((current) => [...current].map((entry) => entry.id === saved.id ? saved : entry).sort((a, b) => (b.updated_at ?? "").localeCompare(a.updated_at ?? "") || b.id - a.id));
  });
  const { proposal } = editor;

  async function addItem(): Promise<void> {
    editor.setSaveState("saving"); editor.setErrorMessage(null);
    try {
      await addItemToCurrentProposal(
        (current) => addProposalItem(apiBaseUrl, current),
        editor.getCurrentProposal,
        editor.setProposal,
      );
    } catch { editor.setSaveState("error"); editor.setErrorMessage("No se pudo añadir el ítem. Inténtalo nuevamente."); }
  }

  async function removeItem(item: ProposalItem): Promise<void> {
    editor.setSaveState("saving"); editor.setErrorMessage(null);
    try {
      await removeItemFromCurrentProposal(
        () => removeProposalItem(apiBaseUrl, editor.getCurrentProposal().id, item.id),
        item.id,
        editor.getCurrentProposal,
        editor.setProposal,
      );
    } catch { editor.setSaveState("error"); editor.setErrorMessage("No se pudo quitar el ítem. El contenido sigue disponible para reintentar."); }
  }

  async function onDelete(): Promise<void> {
    try { await deleteProposal(apiBaseUrl, proposal.id); router.push("/"); }
    catch { editor.setErrorMessage("No se pudo eliminar la propuesta. Inténtalo nuevamente."); editor.setSaveState("error"); }
  }

  async function onCreate(): Promise<void> {
    try {
      const created = await createProposal(apiBaseUrl);
      setProposals((current) => [created, ...current]);
      router.push("/proposals/" + String(created.id));
    } catch { editor.setErrorMessage("No se pudo crear la propuesta. Inténtalo nuevamente."); }
  }

  return <div className="flex min-h-screen">
    <ProposalSidebar proposals={proposals} currentProposalId={proposal.id} onCreate={() => void onCreate()} />
    <main className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2"><p className="text-sm font-medium text-muted-foreground">Propuesta</p><h1 className="text-3xl font-semibold tracking-tight">{proposal.title || "Nueva propuesta"}</h1></header>
      <section className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
        <ProposalHeader proposal={proposal} expanded={headerExpanded} onToggle={() => { setHeaderExpanded(!headerExpanded); }} onChange={editor.setProposal} />
        <ProposalItemsTable items={proposal.items} rates={editor.rateDrafts} onItemChange={editor.updateItem} onRateChange={editor.updateHourlyRate} onAdd={() => { void addItem(); }} onRemove={(item) => { void removeItem(item); }} />
        <ProposalTotalsPanel proposal={proposal} rates={initialTaxRates} onChange={editor.setProposal} />
        <div className="flex items-center justify-between gap-3">
          <SaveStatus state={editor.saveState} error={editor.errorMessage} onRetry={editor.retrySave} />
          <AlertDialog>
            <AlertDialogTrigger asChild><Button type="button" variant="destructive">Eliminar propuesta</Button></AlertDialogTrigger>
            <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar esta propuesta?</AlertDialogTitle><AlertDialogDescription>Se eliminarán también sus ítems. Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => void onDelete()}>Eliminar</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>
    </main>
  </div>;
}
