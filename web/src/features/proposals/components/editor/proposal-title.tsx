"use client";

import { CheckIcon, PencilIcon } from "lucide-react";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PROPOSAL_TITLE_MAX } from "@/features/proposals/lib/editor/proposal-limits";
import { messages } from "@/i18n/es";
import {
  finishTitleEditOnKeyDown,
  proposalTitle,
  proposalTitleAction,
} from "@/features/proposals/lib/editor/proposal-title";
import type { ProposalTitleProps } from "@/types";

const ProposalTitleActionIconViews = {
  check: CheckIcon,
  pencil: PencilIcon,
};

export function ProposalTitle({
  title,
  editing,
  onChange,
  onStartEdit,
  onFinishEdit,
}: ProposalTitleProps) {
  const { ariaLabel, onClick, onMouseDown, icon } = proposalTitleAction(
    editing,
    onStartEdit,
    onFinishEdit,
  );
  const ActionIcon = ProposalTitleActionIconViews[icon];

  return (
    <div className="flex min-w-0 items-center gap-2">
      {editing && (
        <Input
          id="proposal-title"
          aria-label={messages.editor.header.title}
          maxLength={PROPOSAL_TITLE_MAX}
          value={title}
          className="h-12 min-w-[16rem] flex-1 font-heading text-2xl font-semibold tracking-tight"
          onChange={(event) => {
            onChange(event.currentTarget.value);
          }}
          onBlur={onFinishEdit}
          onKeyDown={(event) => {
            finishTitleEditOnKeyDown(event, onFinishEdit);
          }}
        />
      )}
      {!editing && (
        <Text as="h1" variant="title">
          {proposalTitle(title)}
        </Text>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={ariaLabel}
        onMouseDown={onMouseDown}
        onClick={onClick}
      >
        <ActionIcon />
      </Button>
    </div>
  );
}
