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
    <header className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text variant="eyebrow">{commonCopy.tagline}</Text>
          <Text as="h1" variant="title">
            {commonCopy.appName}
          </Text>
        </div>
        {showLogout && (
          <Button variant="outline" onClick={onLogout} disabled={logoutPending}>
            {workspaceCopy.logout}
          </Button>
        )}
      </div>
      {showLogoutError && <Text variant="error">{workspaceCopy.logoutError}</Text>}
    </header>
  );
}
