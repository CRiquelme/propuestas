"use client";

import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { SAVE_STATUS, statusDotVariants } from "@/features/proposals/lib/save-status";
import type { SaveState } from "@/features/proposals/types";

type Props = { state: SaveState; error: string | null; onRetry: () => void };

export function SaveStatus({ state, error, onRetry }: Props) {
  const { label, tone, canRetry } = SAVE_STATUS[state];

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-sm" role="status" aria-live="polite">
        <div aria-hidden="true" className={statusDotVariants({ tone })} />
        <Text as="span">{label}</Text>
        {canRetry && (
          <Button variant="link" size="sm" onClick={onRetry}>
            {editorCopy.save.retry}
          </Button>
        )}
      </div>
      {error && <Text variant="error">{error}</Text>}
    </div>
  );
}
