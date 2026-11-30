import {
  INVALID_HOURLY_RATE_MESSAGE,
  isValidHourlyRate,
} from "@/features/proposals/lib/save/hourly-rate";
import { createDebounce, createSaveRunner } from "@/features/proposals/lib/save-controller-runtime";
import { useEditorStore } from "@/features/proposals/stores/editor-store";
import type { Proposal, ProposalItem } from "@/features/proposals/types";

export type SaveControllerDeps = {
  save: (proposal: Proposal) => Promise<Proposal>;
  onSaved: (saved: Proposal) => void;
};

const state = () => useEditorStore.getState();

function withoutRemovedItems(proposal: Proposal, removedItemIds: Set<number>): Proposal {
  return { ...proposal, items: proposal.items.filter((item) => !removedItemIds.has(item.id)) };
}

const hasInvalidRateDraft = (): boolean =>
  Object.values(state().rateDrafts).some((value) => !isValidHourlyRate(value));

function commitDraft(next: Proposal, removedItemIds: Set<number>): number {
  state().edit(withoutRemovedItems(next, removedItemIds));
  return state().revision;
}

function rejectDraft(message: string, removedItemIds: Set<number>, cancel: () => void): void {
  const revision = commitDraft(state().proposal, removedItemIds);
  cancel();
  state().markError(message, revision);
}

const withUpdatedItem = (
  current: Proposal,
  itemId: number,
  updates: Partial<ProposalItem>,
): Proposal => ({
  ...current,
  items: current.items.map((item) => (item.id === itemId ? { ...item, ...updates } : item)),
});

function retrySave(
  removedItemIds: Set<number>,
  enqueue: (proposal: Proposal, revision: number) => Promise<void>,
): void {
  if (hasInvalidRateDraft()) {
    state().markError(INVALID_HOURLY_RATE_MESSAGE);
    return;
  }
  const revision = commitDraft(state().proposal, removedItemIds);
  void enqueue(state().proposal, revision);
  state().markSaving();
}

function cancelClock(debounce: ReturnType<typeof createDebounce>): void {
  debounce.cancel();
}

function removeDraftItem(removedItemIds: Set<number>, itemId: number): void {
  removedItemIds.add(itemId);
  commitDraft(state().proposal, removedItemIds);
}

function cancelPending(
  debounce: ReturnType<typeof createDebounce>,
  runner: ReturnType<typeof createSaveRunner>,
): Promise<void> {
  debounce.cancel();
  return runner.cancel();
}

function markBegin(): void {
  state().markSaving();
}

function markFail(message: string): void {
  state().markError(message);
}

export function createSaveController(loadedKey: string | null, deps: SaveControllerDeps) {
  const removedItemIds = new Set<number>();
  const debounce = createDebounce();
  const runner = createSaveRunner(loadedKey, deps);
  const enqueue = (proposal: Proposal, revision: number): Promise<void> =>
    runner.enqueue(proposal, revision);

  function scheduleSave(next: Proposal): void {
    const revision = commitDraft(next, removedItemIds);
    if (hasInvalidRateDraft()) {
      rejectDraft(INVALID_HOURLY_RATE_MESSAGE, removedItemIds, () => {
        cancelClock(debounce);
      });
      return;
    }
    state().markSaving();
    debounce.set(() => {
      void runner.enqueue(withoutRemovedItems(next, removedItemIds), revision);
    });
  }

  function updateItem(itemId: number, updates: Partial<ProposalItem>): void {
    scheduleSave(withUpdatedItem(state().proposal, itemId, updates));
  }

  function updateHourlyRate(itemId: number, value: string): void {
    state().setRateDraft(itemId, value);
    if (!isValidHourlyRate(value)) {
      rejectDraft(INVALID_HOURLY_RATE_MESSAGE, removedItemIds, () => {
        cancelClock(debounce);
      });
      return;
    }
    updateItem(itemId, { hourly_rate: Number(value) });
  }

  return {
    scheduleSave,
    updateItem,
    updateHourlyRate,
    retrySave: () => {
      retrySave(removedItemIds, enqueue);
    },
    removeDraftItem: (itemId: number): void => {
      removeDraftItem(removedItemIds, itemId);
    },
    cancelPendingSave: () => cancelPending(debounce, runner),
    begin: markBegin,
    fail: markFail,
  };
}

export type SaveController = ReturnType<typeof createSaveController>;
