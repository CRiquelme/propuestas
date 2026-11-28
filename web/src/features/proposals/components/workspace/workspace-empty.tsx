"use client";

import { FileTextIcon } from "lucide-react";
import { Text } from "@/components/text";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { workspaceCopy } from "@/features/proposals/lib/copy/workspace";

type Props = { title: string; showCreateError: boolean };

export function WorkspaceEmpty({ title, showCreateError }: Props) {
  return (
    <Card className="shadow-none">
      <CardContent className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="rounded-full bg-muted p-3 text-muted-foreground">
          <FileTextIcon aria-hidden="true" className="size-6" />
        </div>
        <div className="flex flex-col gap-1">
          <CardTitle>
            <Text as="h2" variant="heading">
              {title}
            </Text>
          </CardTitle>
          <CardDescription>{workspaceCopy.emptyDescription}</CardDescription>
        </div>
        {showCreateError && <Text variant="error">{workspaceCopy.createError}</Text>}
      </CardContent>
    </Card>
  );
}
