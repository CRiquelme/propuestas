"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { createProposal, addProposalItem, deleteProposal, removeProposalItem } from "@/features/proposals/api";
import { addItemToCurrentProposal, removeItemFromCurrentProposal } from "@/features/proposals/proposal-item-mutations";
import { ProposalHeader } from "@/features/proposals/proposal-header";
import { ProposalSidebar } from "@/features/proposals/proposal-sidebar";
import { calculateProposalItemsCost, isCompleteProposalItem } from "@/features/proposals/proposal-items";
import { useProposalAutosave } from "@/features/proposals/use-proposal-autosave";
import { SaveStatus } from "@/features/proposals/save-status";
import { formatCurrency } from "@/lib/format";
import type { Proposal, ProposalItem } from "@/features/proposals/proposal-types";

type ProposalEditorProps = { initialProposal: Proposal; initialProposals: Proposal[]; apiBaseUrl: string };

export function ProposalEditor({ initialProposal, initialProposals, apiBaseUrl }: ProposalEditorProps) {
  const router = useRouter();
  const [proposals, setProposals] = useState(initialProposals);
  const [headerExpanded, setHeaderExpanded] = useState(false);
  const editor = useProposalAutosave(initialProposal, apiBaseUrl, (saved) => {
    setProposals((current) => [...current].map((entry) => entry.id === saved.id ? saved : entry).sort((a, b) => (b.updated_at ?? "").localeCompare(a.updated_at ?? "") || b.id - a.id));
  });
  const { proposal } = editor;
  const total = calculateProposalItemsCost(proposal.items);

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
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Ítems</h2><Button type="button" variant="outline" onClick={() => void addItem()}>Añadir ítem</Button></div>
          {proposal.items.map((item, index) => <div key={item.id} className="rounded-lg border p-4">
            <div className="mb-4 flex items-center justify-between"><h3 className="font-medium">Ítem {index + 1}</h3><Button type="button" variant="ghost" onClick={() => { void removeItem(item); }}>Quitar ítem</Button></div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2"><Label htmlFor={"item-work-" + String(item.id)}>Trabajo</Label><Input id={"item-work-" + String(item.id)} value={item.work ?? ""} onChange={(event) => { editor.updateItem(item.id, { work: event.currentTarget.value || null }); }} /></div>
              <div className="flex flex-col gap-2"><Label htmlFor={"item-hours-" + String(item.id)}>Horas</Label><Input id={"item-hours-" + String(item.id)} type="number" min="1" step="1" value={item.hours ?? ""} onChange={(event) => { const value = event.currentTarget.value; const hours = value === "" ? null : Number(value); if (hours === null || Number.isInteger(hours)) editor.updateItem(item.id, { hours }); }} /></div>
              <div className="flex flex-col gap-2"><Label htmlFor={"item-rate-" + String(item.id)}>Valor hora</Label><Input id={"item-rate-" + String(item.id)} type="number" min="1" step="1" value={editor.rateDrafts[item.id] ?? String(item.hourly_rate)} onChange={(event) => { editor.updateHourlyRate(item.id, event.currentTarget.value); }} /></div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-4"><span className="font-medium">Costo</span><output className="text-lg font-semibold tabular-nums">{formatCurrency(isCompleteProposalItem(item) && item.hours !== null ? item.hours * item.hourly_rate : 0)}</output></div>
          </div>)}
          <div className="flex items-center justify-between border-t pt-4"><span className="font-medium">Total</span><output className="text-lg font-semibold tabular-nums">{formatCurrency(total)}</output></div>
        </section>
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
