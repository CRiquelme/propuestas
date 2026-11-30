"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ProposalDataSource } from "@/features/proposals/api/data-source";
import { upsertProposalInList } from "@/features/proposals/lib/data/proposal-cache";
import { createSaveController } from "@/features/proposals/lib/save-controller";
import { useEditorStore } from "@/features/proposals/stores/editor-store";
import type { Proposal } from "@/features/proposals/types";

export function useProposalAutosave(initialProposal: Proposal, source: ProposalDataSource) {
  const queryClient = useQueryClient();
  const loadedKey = JSON.stringify(source.keys.detail(initialProposal.id));
  const proposal = useEditorStore((current) => current.proposal);
  const rateDrafts = useEditorStore((current) => current.rateDrafts);
  const saveState = useEditorStore((current) => current.saveState);
  const errorMessage = useEditorStore((current) => current.errorMessage);
  const updateMutation = useMutation({
    mutationFn: (nextProposal: Proposal) => source.update(nextProposal),
  });

  function onSaved(saved: Proposal): void {
    queryClient.setQueryData<Proposal>(source.keys.detail(saved.id), saved);
    queryClient.setQueryData<Proposal[]>(source.keys.list(), (current) =>
      upsertProposalInList(current, saved),
    );
  }

  const [controller] = useState(() =>
    createSaveController(loadedKey, {
      save: (next) => updateMutation.mutateAsync(next),
      onSaved,
    }),
  );

  return {
    proposal,
    rateDrafts,
    saveState,
    errorMessage,
    getCurrentProposal: () => useEditorStore.getState().proposal,
    updateProposal: controller.scheduleSave,
    updateItem: controller.updateItem,
    updateHourlyRate: controller.updateHourlyRate,
    retrySave: controller.retrySave,
    removeDraftItem: controller.removeDraftItem,
    cancelPendingSave: controller.cancelPendingSave,
    begin: controller.begin,
    fail: controller.fail,
  };
}
