"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { addProposalItem, deleteProposal, getTaxRates, removeProposalItem } from "@/features/proposals/api";
import { addItemToCurrentProposal, removeItemFromCurrentProposal } from "@/features/proposals/lib/item-mutations";
import { proposalKeys } from "@/features/proposals/lib/query-keys";
import { upsertProposalInList } from "@/features/proposals/lib/proposal-cache";
import { ProposalHeader } from "@/features/proposals/components/header";
import { ProposalItemsTable } from "@/features/proposals/components/items-table";
import { useProposalAutosave } from "@/features/proposals/hooks/use-autosave";
import { useProposalQuery } from "@/features/proposals/hooks/use-queries";
import { SaveStatus } from "@/features/proposals/components/save-status";
import { ProposalTotalsPanel } from "@/features/proposals/components/totals-panel";
import type { Proposal, ProposalItem } from "@/features/proposals/types";

type ProposalEditorProps = { initialProposal: Proposal; apiBaseUrl: string; onDeleted: () => void };

export function ProposalEditor({ initialProposal, apiBaseUrl, onDeleted }: ProposalEditorProps) {
  const queryClient = useQueryClient();
  const proposalQuery = useProposalQuery(apiBaseUrl, initialProposal.id, initialProposal);
  const taxRatesQuery = useQuery({ queryKey: proposalKeys.taxRates, queryFn: () => getTaxRates(apiBaseUrl), staleTime: 60_000 });
  const [headerExpanded, setHeaderExpanded] = useState(false);
  const editor = useProposalAutosave(proposalQuery.data, apiBaseUrl);
  const { proposal } = editor;

  const deleteMutation = useMutation({
    mutationFn: (proposalId: number) => deleteProposal(apiBaseUrl, proposalId),
    onSuccess: (_result, proposalId) => {
      queryClient.setQueryData<Proposal[]>(proposalKeys.list(), (current) => (current ?? []).filter((entry) => entry.id !== proposalId));
      onDeleted();
    },
    onError: () => {
      editor.setErrorMessage("No se pudo eliminar la propuesta. Inténtalo nuevamente.");
      editor.setSaveState("error");
    },
  });
  const addItemMutation = useMutation({
    mutationFn: (current: Proposal) => addProposalItem(apiBaseUrl, current),
  });
  const removeItemMutation = useMutation({
    mutationFn: ({ proposalId, itemId }: { proposalId: number; itemId: number }) => removeProposalItem(apiBaseUrl, proposalId, itemId),
  });

  function updateProposalCache(updated: Proposal): void {
    queryClient.setQueryData<Proposal>(proposalKeys.detail(updated.id), updated);
    queryClient.setQueryData<Proposal[]>(proposalKeys.list(), (current) => upsertProposalInList(current, updated));
  }

  async function addItem(): Promise<void> {
    editor.setSaveState("saving");
    editor.setErrorMessage(null);
    try {
      await addItemToCurrentProposal(
        (current) => addItemMutation.mutateAsync(current),
        editor.getCurrentProposal,
        editor.setProposal,
      );
      updateProposalCache(editor.getCurrentProposal());
    } catch {
      editor.setSaveState("error");
      editor.setErrorMessage("No se pudo añadir el ítem. Inténtalo nuevamente.");
    }
  }

  async function removeItem(item: ProposalItem): Promise<void> {
    editor.setSaveState("saving");
    editor.setErrorMessage(null);
    try {
      await removeItemFromCurrentProposal(
        () => removeItemMutation.mutateAsync({ proposalId: editor.getCurrentProposal().id, itemId: item.id }),
        item.id,
        editor.getCurrentProposal,
        editor.setProposal,
      );
      updateProposalCache(editor.getCurrentProposal());
    } catch {
      editor.setSaveState("error");
      editor.setErrorMessage("No se pudo quitar el ítem. El contenido sigue disponible para reintentar.");
    }
  }

  return <div className="flex flex-col gap-8">
    <header className="flex flex-col gap-2"><p className="text-sm font-medium text-muted-foreground">Propuesta</p><h2 className="text-3xl font-semibold tracking-tight">{proposal.title || "Nueva propuesta"}</h2></header>
    <section className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
      <ProposalHeader proposal={proposal} expanded={headerExpanded} onToggle={() => { setHeaderExpanded(!headerExpanded); }} onChange={editor.setProposal} />
      <ProposalItemsTable items={proposal.items} rates={editor.rateDrafts} onItemChange={editor.updateItem} onRateChange={editor.updateHourlyRate} onAdd={() => { void addItem(); }} onRemove={(item) => { void removeItem(item); }} />
      <ProposalTotalsPanel proposal={proposal} rates={taxRatesQuery.data ?? []} onChange={editor.setProposal} />
      <div className="flex items-center justify-between gap-3">
        <SaveStatus state={editor.saveState} error={editor.errorMessage} onRetry={editor.retrySave} />
        <AlertDialog>
          <AlertDialogTrigger asChild><Button type="button" variant="destructive">Eliminar propuesta</Button></AlertDialogTrigger>
          <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar esta propuesta?</AlertDialogTitle><AlertDialogDescription>Se eliminarán también sus ítems. Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => { deleteMutation.mutate(proposal.id); }}>Eliminar</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </section>
  </div>;
}
