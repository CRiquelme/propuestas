"use client";

import { FileTextIcon } from "lucide-react";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { fieldValue, updateProposalField } from "@/features/proposals/lib/proposal-fields";
import type { Proposal } from "@/features/proposals/types";
import { commonCopy } from "@/lib/copy";

type Props = {
  proposal: Proposal;
  open: boolean;
  onChange: (proposal: Proposal) => void;
  onOpenChange: (open: boolean) => void;
};

type DataFieldsProps = {
  proposal: Proposal;
  onChange: (proposal: Proposal) => void;
};

export function ProposalDataFields({ proposal, onChange }: DataFieldsProps) {
  const { applicant, email, description } = proposal;
  return (
    <div className="grid gap-4 px-4">
      <div className="grid gap-4 xl:grid-cols-2">
        <FormField id="applicant" label={editorCopy.header.applicant}>
          <Input
            id="applicant"
            value={fieldValue(applicant)}
            onChange={(event) => {
              onChange(updateProposalField(proposal, "applicant", event.currentTarget.value));
            }}
          />
        </FormField>
        <FormField id="email" label={commonCopy.email}>
          <Input
            id="email"
            type="email"
            spellCheck={false}
            value={fieldValue(email)}
            onChange={(event) => {
              onChange(updateProposalField(proposal, "email", event.currentTarget.value));
            }}
          />
        </FormField>
      </div>
      <FormField id="description" label={editorCopy.header.description}>
        <Textarea
          id="description"
          value={fieldValue(description)}
          onChange={(event) => {
            onChange(updateProposalField(proposal, "description", event.currentTarget.value));
          }}
        />
      </FormField>
    </div>
  );
}

export function ProposalDataSheet({ proposal, open, onChange, onOpenChange }: Props) {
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
