"use client";

import { FormField } from "@/components/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { editorCopy } from "@/features/proposals/lib/copy/editor";
import { fieldValue, updateProposalField } from "@/features/proposals/lib/editor/proposal-fields";
import type { ProposalDataFieldsProps } from "@/features/proposals/types";
import { commonCopy } from "@/shared/copy/copy";

export function ProposalDataFields({ proposal, onChange }: ProposalDataFieldsProps) {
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
