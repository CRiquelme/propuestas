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
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import type { ProposalDataSheetProps } from "@/features/proposals/types";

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
            aria-label={editorCopy.header.data}
            onClick={() => {
              onOpenChange(true);
            }}
          >
            <FileTextIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{editorCopy.header.data}</TooltipContent>
      </Tooltip>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="overscroll-contain overflow-auto xl:max-w-lg">
          <SheetHeader>
            <SheetTitle>{editorCopy.header.data}</SheetTitle>
            <SheetDescription>{editorCopy.header.dataDescription}</SheetDescription>
          </SheetHeader>
          <ProposalDataFields proposal={proposal} onChange={onChange} />
        </SheetContent>
      </Sheet>
    </>
  );
}
