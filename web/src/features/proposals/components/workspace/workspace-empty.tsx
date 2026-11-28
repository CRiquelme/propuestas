"use client";

import { Text } from "@/components/text";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { workspaceCopy } from "@/features/proposals/lib/copy/workspace";

type Props = { title: string; showCreateError: boolean };

export function WorkspaceEmpty({ title, showCreateError }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Text as="h2" variant="heading">
            {title}
          </Text>
        </CardTitle>
        <CardDescription>{workspaceCopy.emptyDescription}</CardDescription>
      </CardHeader>
      {showCreateError && (
        <CardContent>
          <Text variant="error">{workspaceCopy.createError}</Text>
        </CardContent>
      )}
    </Card>
  );
}
