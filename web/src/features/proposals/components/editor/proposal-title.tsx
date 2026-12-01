"use client";

import { PencilIcon } from "lucide-react";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { messages } from "@/i18n/es";
import { proposalTitle } from "@/features/proposals/lib/editor/proposal-title";
import type { ProposalTitleProps } from "@/features/proposals/types";

export function ProposalTitle({
  title,
  editing,
  onChange,
  onStartEdit,
  onFinishEdit,
}: ProposalTitleProps) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {editing && (
        <Input
          id="proposal-title"
          aria-label={messages.editor.header.title}
          maxLength={255}
          value={title}
          onChange={(event) => {
            onChange(event.currentTarget.value);
          }}
          onBlur={onFinishEdit}
        />
      )}
      {!editing && (
        <>
          <Text as="h1" variant="title">
            {proposalTitle(title)}
          </Text>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={messages.editor.header.editTitle}
            onClick={onStartEdit}
          >
            <PencilIcon />
          </Button>
        </>
      )}
    </div>
  );
}
