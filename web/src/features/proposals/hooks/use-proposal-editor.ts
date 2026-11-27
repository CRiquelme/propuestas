"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ProposalDataSource } from "@/features/proposals/api/data-source";
import { useProposalAutosave } from "@/features/proposals/hooks/use-autosave";
import { useProposalQuery } from "@/features/proposals/hooks/use-queries";
import {
  addItemToCurrentProposal,
  removeItemFromCurrentProposal,
} from "@/features/proposals/lib/item-mutations";
import {
  removeProposalFromList,
  upsertProposalInList,
} from "@/features/proposals/lib/proposal-cache";
import type { Proposal, ProposalItem } from "@/features/proposals/types";

export type ProposalEditorProps = {
  initialProposal: Proposal;
  source: ProposalDataSource;
  onDeleted: () => void;
};

export function useProposalEditor({ initialProposal, source, onDeleted }: ProposalEditorProps) {
  const queryClient = useQueryClient();
  const proposalQuery = useProposalQuery(source, initialProposal.id, initialProposal);
  const taxRatesQuery = useQuery({
    queryKey: source.keys.taxRates,
    queryFn: () => source.taxRates(),
    staleTime: 60_000,
  });
  const [headerExpanded, setHeaderExpanded] = useState(false);
  const editor = useProposalAutosave(proposalQuery.data, source);

  function updateProposalCache(updated: Proposal): void {
    queryClient.setQueryData<Proposal>(source.keys.detail(updated.id), updated);
    queryClient.setQueryData<Proposal[]>(source.keys.list(), (current) =>
      upsertProposalInList(current, updated),
    );
  }

  const deleteMutation = useMutation({
    mutationFn: (proposalId: number) => source.remove(proposalId),
    onSuccess: (_result, proposalId) => {
      queryClient.setQueryData<Proposal[]>(source.keys.list(), (current) =>
        removeProposalFromList(current, proposalId),
      );
      onDeleted();
    },
    onError: () => {
      editor.fail("No se pudo eliminar la propuesta. Inténtalo nuevamente.");
    },
  });
  const addItemMutation = useMutation({
    mutationFn: (current: Proposal) => source.addItem(current),
  });
  const removeItemMutation = useMutation({
    mutationFn: ({ proposalId, itemId }: { proposalId: number; itemId: number }) =>
      source.removeItem(proposalId, itemId),
  });

  async function addItem(): Promise<void> {
    editor.begin();
    try {
      await addItemToCurrentProposal(
        (current) => addItemMutation.mutateAsync(current),
        editor.getCurrentProposal,
        editor.updateProposal,
      );
      updateProposalCache(editor.getCurrentProposal());
    } catch {
      editor.fail("No se pudo añadir el ítem. Inténtalo nuevamente.");
    }
  }

  async function removeItem(item: ProposalItem): Promise<void> {
    editor.begin();
    editor.removeDraftItem(item.id);
    try {
      await editor.cancelPendingSave();
      await removeItemFromCurrentProposal(
        () =>
          removeItemMutation.mutateAsync({
            proposalId: editor.getCurrentProposal().id,
            itemId: item.id,
          }),
        item.id,
        editor.getCurrentProposal,
        editor.updateProposal,
      );
      updateProposalCache(editor.getCurrentProposal());
    } catch {
      editor.fail("No se pudo quitar el ítem. El contenido sigue disponible para reintentar.");
    }
  }

  return {
    proposal: editor.proposal,
    rateDrafts: editor.rateDrafts,
    saveState: editor.saveState,
    errorMessage: editor.errorMessage,
    taxRates: taxRatesQuery.data ?? [],
    headerExpanded,
    toggleHeader: () => {
      setHeaderExpanded(!headerExpanded);
    },
    updateProposal: editor.updateProposal,
    updateItem: editor.updateItem,
    updateHourlyRate: editor.updateHourlyRate,
    retrySave: editor.retrySave,
    deleteProposal: () => {
      deleteMutation.mutate(editor.proposal.id);
    },
    addItem: () => {
      void addItem();
    },
    removeItem: (item: ProposalItem) => {
      void removeItem(item);
    },
  };
}
