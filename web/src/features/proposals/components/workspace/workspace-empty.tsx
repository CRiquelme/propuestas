"use client";
import type { WorkspaceEmptyProps } from "@/types";

import { FileTextIcon } from "lucide-react";
import { Text } from "@/components/text";
import { messages } from "@/i18n/es";

export function WorkspaceEmpty({ title, showCreateError }: WorkspaceEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="rounded-full bg-muted p-3 text-muted-foreground">
        <FileTextIcon aria-hidden="true" className="size-6" />
      </div>
      <header className="flex flex-col gap-1">
        <Text as="h1" variant="heading">
          {title}
        </Text>
      </header>
      <Text variant="muted">{messages.proposals.workspace.emptyDescription}</Text>
      {showCreateError && <Text variant="error">{messages.proposals.workspace.createError}</Text>}
    </div>
  );
}
