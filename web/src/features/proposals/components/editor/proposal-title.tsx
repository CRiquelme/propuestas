"use client";

import { PencilIcon } from "lucide-react";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { proposalTitle } from "@/features/proposals/lib/proposal-title";

type Props = {
  title: string;
  editing: boolean;
  onChange: (title: string) => void;
  onStartEdit: () => void;
  onFinishEdit: () => void;
};

export function ProposalTitle({ title, editing, onChange, onStartEdit, onFinishEdit }: Props) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {editing && (
        <Input
          id="proposal-title"
          aria-label={editorCopy.header.title}
          autoFocus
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
          <Text as="h2" variant="title">
            {proposalTitle(title)}
          </Text>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={editorCopy.header.editTitle}
            onClick={onStartEdit}
          >
            <PencilIcon />
          </Button>
        </>
      )}
    </div>
  );
}
