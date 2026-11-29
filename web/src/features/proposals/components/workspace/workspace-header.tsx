"use client";

import { Text } from "@/components/text";
import { workspaceCopy } from "@/features/proposals/lib/copy/workspace";
import { commonCopy } from "@/lib/copy";

type Props = {
  showLogoutError: boolean;
};

export function WorkspaceHeader({ showLogoutError }: Props) {
  return (
    <header className="flex flex-col gap-4 border-b pb-6">
      <div className="flex flex-col gap-1">
        <Text as="h1" variant="title">
          {commonCopy.appName}
        </Text>
      </div>
      {showLogoutError && <Text variant="error">{workspaceCopy.logoutError}</Text>}
    </header>
  );
}
