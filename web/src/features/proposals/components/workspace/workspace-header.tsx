"use client";

import { Text } from "@/components/text";
import { messages } from "@/i18n/es";
import type { WorkspaceHeaderProps } from "@/features/proposals/types";

export function WorkspaceHeader({ showLogoutError }: WorkspaceHeaderProps) {
  return (
    showLogoutError && (
      <header className="flex flex-col gap-4 border-b pb-6">
        <Text variant="error">{messages.proposals.workspace.logoutError}</Text>
      </header>
    )
  );
}
