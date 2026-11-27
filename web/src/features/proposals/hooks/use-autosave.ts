"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { TITLE_TOO_LONG_MESSAGE } from "@/features/proposals/api";
import type { ProposalDataSource } from "@/features/proposals/api/data-source";
import { INVALID_HOURLY_RATE_MESSAGE, isValidHourlyRate } from "@/features/proposals/lib/hourly-rate";
import { upsertProposalInList } from "@/features/proposals/lib/proposal-cache";
import { SerializedSaveQueue } from "@/features/proposals/lib/save-queue";
import { useEditorStore } from "@/features/proposals/stores/editor-store";
import type { Proposal, ProposalItem } from "@/features/proposals/types";

type PendingSave = { proposal: Proposal; onSuccess: (saved: Proposal) => void };
type SaveControllerDeps = {
  save: (proposal: Proposal) => Promise<Proposal>;
  onSaved: (saved: Proposal) => void;
};
export type SaveController = {
  scheduleSave: (next: Proposal) => void;
  updateItem: (itemId: number, updates: Partial<ProposalItem>) => void;
  updateHourlyRate: (itemId: number, value: string) => void;
  retrySave: () => void;
  cancelPendingSave: () => Promise<void>;
  begin: () => void;
  fail: (message: string) => void;
};

function messageForSaveError(error: unknown): string {
  return error instanceof Error && error.message === TITLE_TOO_LONG_MESSAGE
    ? TITLE_TOO_LONG_MESSAGE
    : "No se guardaron los cambios. El texto editado sigue aquí; puedes reintentar.";
}

export function createSaveController(loadedKey: string | null, deps: SaveControllerDeps): SaveController {
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  const queue = new SerializedSaveQueue<PendingSave>(async (entry) => {
    const saved = await deps.save(entry.proposal);
    entry.onSuccess(saved);
  });

  function applies(): boolean {
    return useEditorStore.getState().loadedKey === loadedKey;
  }

  function enqueue(next: Proposal, currentRevision: number): void {
    void queue.enqueue({
      proposal: next,
      onSuccess: (saved) => {
        deps.onSaved(saved);
        if (!applies() || useEditorStore.getState().revision !== currentRevision) return;
        useEditorStore.getState().markSaved(saved, currentRevision);
      },
    }).catch((error: unknown) => {
      if (!applies()) return;
      useEditorStore.getState().markError(messageForSaveError(error), currentRevision);
    });
  }

  function hasInvalidRateDraft(): boolean {
    return Object.values(useEditorStore.getState().rateDrafts).some((value) => !isValidHourlyRate(value));
  }

  function scheduleSave(next: Proposal): void {
    useEditorStore.getState().edit(next);
    const currentRevision = useEditorStore.getState().revision;
    if (hasInvalidRateDraft()) {
      useEditorStore.getState().markError(INVALID_HOURLY_RATE_MESSAGE, currentRevision);
      return;
    }
    useEditorStore.getState().markSaving();
    if (saveTimer !== null) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = null;
      enqueue(next, currentRevision);
    }, 300);
  }

  function updateItem(itemId: number, updates: Partial<ProposalItem>): void {
    const current = useEditorStore.getState().proposal;
    scheduleSave({ ...current, items: current.items.map((item) => item.id === itemId ? { ...item, ...updates } : item) });
  }

  function updateHourlyRate(itemId: number, value: string): void {
    useEditorStore.getState().setRateDraft(itemId, value);
    if (!isValidHourlyRate(value)) {
      const current = useEditorStore.getState().proposal;
      useEditorStore.getState().edit(current);
      const currentRevision = useEditorStore.getState().revision;
      if (saveTimer !== null) {
        clearTimeout(saveTimer);
        saveTimer = null;
      }
      useEditorStore.getState().markError(INVALID_HOURLY_RATE_MESSAGE, currentRevision);
      return;
    }
    const current = useEditorStore.getState().proposal;
    scheduleSave({ ...current, items: current.items.map((item) => item.id === itemId ? { ...item, hourly_rate: Number(value) } : item) });
  }

  function retrySave(): void {
    if (hasInvalidRateDraft()) {
      useEditorStore.getState().markError(INVALID_HOURLY_RATE_MESSAGE);
      return;
    }
    const currentRevision = useEditorStore.getState().revision;
    enqueue(useEditorStore.getState().proposal, currentRevision);
    useEditorStore.getState().markSaving();
  }

  function cancelPendingSave(): Promise<void> {
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    return queue.cancel();
  }

  return {
    scheduleSave,
    updateItem,
    updateHourlyRate,
    retrySave,
    cancelPendingSave,
    begin: () => { useEditorStore.getState().markSaving(); },
    fail: (message) => { useEditorStore.getState().markError(message); },
  };
}

export function useProposalAutosave(initialProposal: Proposal, source: ProposalDataSource) {
  const queryClient = useQueryClient();
  const loadedKey = JSON.stringify(source.keys.detail(initialProposal.id));
  const proposal = useEditorStore((state) => state.proposal);
  const rateDrafts = useEditorStore((state) => state.rateDrafts);
  const saveState = useEditorStore((state) => state.saveState);
  const errorMessage = useEditorStore((state) => state.errorMessage);
  const updateMutation = useMutation({
    mutationFn: (nextProposal: Proposal) => source.update(nextProposal),
  });
  const [controller] = useState(() => createSaveController(loadedKey, {
    save: (next) => updateMutation.mutateAsync(next),
    onSaved: (saved) => {
      queryClient.setQueryData<Proposal>(source.keys.detail(saved.id), saved);
      queryClient.setQueryData<Proposal[]>(source.keys.list(), (current) => upsertProposalInList(current, saved));
    },
  }));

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
    cancelPendingSave: controller.cancelPendingSave,
    begin: controller.begin,
    fail: controller.fail,
  };
}
