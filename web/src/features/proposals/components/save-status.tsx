"use client";

import { Button } from "@/components/ui/button";
import type { SaveState } from "@/features/proposals/types";

type Props = { state: SaveState; error: string | null; onRetry: () => void };

export function SaveStatus({ state, error, onRetry }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-sm" role="status" aria-live="polite">
        <span
          aria-hidden="true"
          className={
            "size-2 rounded-full " +
            (state === "error"
              ? "bg-destructive"
              : state === "saving"
                ? "bg-amber-500"
                : "bg-emerald-600")
          }
        />
        <span>
          {state === "saving" ? "Guardando" : state === "error" ? "Error" : "Guardado"}
        </span>
        {state === "error" ? (
          <Button variant="link" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
