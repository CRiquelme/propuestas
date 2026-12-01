"use client";

import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { messages } from "@/i18n/es";
import { SAVE_STATUS, statusDotVariants } from "@/features/proposals/lib/editor/save-status";
import type { SaveStatusProps } from "@/features/proposals/types";

export function SaveStatus({ state, error, onRetry }: SaveStatusProps) {
  const { label, tone, canRetry } = SAVE_STATUS[state];

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-sm" role="status" aria-live="polite">
        <div aria-hidden="true" className={statusDotVariants({ tone })} />
        <Text as="span">{label}</Text>
        {canRetry && (
          <Button variant="link" size="sm" onClick={onRetry}>
            {messages.editor.save.retry}
          </Button>
        )}
      </div>
      {error && <Text variant="error">{error}</Text>}
    </div>
  );
}
