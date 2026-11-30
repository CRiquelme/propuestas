import { TITLE_TOO_LONG_MESSAGE } from "@/features/proposals/api";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { SerializedSaveQueue } from "@/features/proposals/lib/save/save-queue";
import { useEditorStore } from "@/features/proposals/stores/editor-store";
import type { Proposal } from "@/features/proposals/types";

type PendingSave = { proposal: Proposal; revision: number };

const state = () => useEditorStore.getState();

function messageForSaveError(error: unknown): string {
  const direct = error instanceof Error && error.message === TITLE_TOO_LONG_MESSAGE;
  return direct ? TITLE_TOO_LONG_MESSAGE : editorCopy.errors.saveFailed;
}

export function createDebounce() {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const cancel = (): void => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  return {
    set(run: () => void): void {
      cancel();
      timer = setTimeout(() => {
        timer = null;
        run();
      }, 300);
    },
    cancel,
  };
}

export function createSaveRunner(
  loadedKey: string | null,
  deps: {
    save: (proposal: Proposal) => Promise<Proposal>;
    onSaved: (saved: Proposal) => void;
  },
) {
  const queue = new SerializedSaveQueue<PendingSave>(async ({ proposal, revision }) => {
    const saved = await deps.save(proposal);
    deps.onSaved(saved);
    if (state().loadedKey !== loadedKey || state().revision !== revision) return;
    state().markSaved(saved, revision);
  });
  return {
    enqueue(proposal: Proposal, revision: number): Promise<void> {
      return queue.enqueue({ proposal, revision }).catch((error: unknown) => {
        if (state().loadedKey !== loadedKey) return;
        state().markError(messageForSaveError(error), revision);
      });
    },
    cancel: (): Promise<void> => queue.cancel(),
  };
}
