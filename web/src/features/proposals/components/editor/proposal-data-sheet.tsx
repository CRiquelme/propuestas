"use client";

import { FileTextIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ProposalDataFields } from "@/features/proposals/components/editor/proposal-data-fields";
import { messages } from "@/i18n/es";
import type { ProposalDataSheetProps } from "@/types";

export function ProposalDataSheet({
  proposal,
  open,
  onChange,
  onOpenChange,
}: ProposalDataSheetProps) {
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={messages.editor.header.data}
            onClick={() => {
              onOpenChange(true);
            }}
          >
            <FileTextIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{messages.editor.header.data}</TooltipContent>
      </Tooltip>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="overscroll-contain overflow-auto xl:max-w-lg">
          <SheetHeader>
            <SheetTitle>{messages.editor.header.data}</SheetTitle>
            <SheetDescription className="sr-only">
              {messages.editor.header.dataDescription}
            </SheetDescription>
          </SheetHeader>
          <ProposalDataFields proposal={proposal} onChange={onChange} />
        </SheetContent>
      </Sheet>
    </>
  );
}
