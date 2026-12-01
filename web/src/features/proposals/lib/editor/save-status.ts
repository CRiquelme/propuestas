import { cva } from "class-variance-authority";
import { messages } from "@/i18n/es";
import type { SaveState } from "@/features/proposals/types";

type SaveStatusInfo = {
  label: string;
  tone: "ok" | "busy" | "error";
  canRetry: boolean;
};

// Record: al sumar un estado a SaveState (p. ej. 'loading'), el mapa obliga a cubrirlo.
export const SAVE_STATUS: Record<SaveState, SaveStatusInfo> = {
  saved: { label: messages.editor.save.saved, tone: "ok", canRetry: false },
  saving: { label: messages.editor.save.saving, tone: "busy", canRetry: false },
  error: { label: messages.editor.save.error, tone: "error", canRetry: true },
};

export const statusDotVariants = cva("size-2 rounded-full", {
  variants: {
    tone: {
      ok: "bg-emerald-600",
      busy: "bg-amber-500",
      error: "bg-destructive",
    },
  },
  defaultVariants: { tone: "ok" },
});
