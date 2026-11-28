"use client";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import {
  fieldValue,
  headerToggleLabel,
  updateProposalField,
} from "@/features/proposals/lib/proposal-fields";
import type { Proposal } from "@/features/proposals/types";
import { commonCopy } from "@/lib/copy";

type Props = {
  proposal: Proposal;
  expanded: boolean;
  onToggle: () => void;
  onChange: (proposal: Proposal) => void;
};

export function ProposalHeader({ proposal, expanded, onToggle, onChange }: Props) {
  const { title, applicant, email, description } = proposal;
  const toggleLabel = headerToggleLabel(expanded);

  return (
    <>
      <FormField id="proposal-title" label={editorCopy.header.title}>
        <Input
          id="proposal-title"
          maxLength={255}
          value={title}
          onChange={(event) => {
            onChange(updateProposalField(proposal, "title", event.currentTarget.value));
          }}
        />
      </FormField>
      <section className="flex flex-col gap-3 border-b pb-4">
        <Button type="button" variant="outline" aria-expanded={expanded} onClick={onToggle}>
          {toggleLabel}
        </Button>
        {expanded && (
          <div className="grid gap-4">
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
                value={fieldValue(email)}
                onChange={(event) => {
                  onChange(updateProposalField(proposal, "email", event.currentTarget.value));
                }}
              />
            </FormField>
            <FormField id="description" label={editorCopy.header.description}>
              <Textarea
                id="description"
                aria-label={editorCopy.header.description}
                value={fieldValue(description)}
                onChange={(event) => {
                  onChange(updateProposalField(proposal, "description", event.currentTarget.value));
                }}
              />
            </FormField>
          </div>
        )}
      </section>
    </>
  );
}
