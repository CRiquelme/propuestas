"use client";

import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { workspaceCopy } from "@/features/proposals/lib/copy/workspace";
import { commonCopy } from "@/lib/copy";

type Props = {
  showLogout: boolean;
  logoutPending: boolean;
  showLogoutError: boolean;
  onLogout: () => void;
};

export function WorkspaceHeader({ showLogout, logoutPending, showLogoutError, onLogout }: Props) {
  return (
    <header className="flex flex-col gap-4 border-b pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <Text variant="eyebrow">{commonCopy.tagline}</Text>
          <Text as="h1" variant="title">
            {commonCopy.appName}
          </Text>
          <Text variant="muted">{workspaceCopy.pageDescription}</Text>
        </div>
        {showLogout && (
          <div className="shrink-0">
            <Button variant="outline" onClick={onLogout} disabled={logoutPending}>
              {workspaceCopy.logout}
            </Button>
          </div>
        )}
      </div>
      {showLogoutError && <Text variant="error">{workspaceCopy.logoutError}</Text>}
    </header>
  );
}
