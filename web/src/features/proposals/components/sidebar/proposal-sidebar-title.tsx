"use client";

import { Text } from "@/components/text";
import { commonCopy } from "@/shared/copy/copy";

export function ProposalSidebarTitle() {
  return (
    <Text as="p" variant="section">
      {commonCopy.appName}
    </Text>
  );
}
