"use client";
import { messages } from "@/i18n/es";

import { FormField } from "@/components/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fieldValue } from "@/features/proposals/lib/editor/proposal-fields";
import { createProposalFieldHandler } from "@/features/proposals/lib/editor/proposal-field-handler";
import type { ProposalDataFieldsProps } from "@/features/proposals/types";
export function ProposalDataFields({ proposal, onChange }: ProposalDataFieldsProps) {
  const { applicant, email, description } = proposal;
  return (
    <div className="grid gap-4 px-4">
      <div className="grid gap-4 xl:grid-cols-2">
        <FormField id="applicant" label={messages.editor.header.applicant}>
          <Input
            id="applicant"
            value={fieldValue(applicant)}
            onChange={createProposalFieldHandler(proposal, "applicant", onChange)}
          />
        </FormField>
        <FormField id="email" label={messages.common.email}>
          <Input
            id="email"
            type="email"
            spellCheck={false}
            value={fieldValue(email)}
            onChange={createProposalFieldHandler(proposal, "email", onChange)}
          />
        </FormField>
      </div>
      <FormField id="description" label={messages.editor.header.description}>
        <Textarea
          id="description"
          value={fieldValue(description)}
          onChange={createProposalFieldHandler(proposal, "description", onChange)}
        />
      </FormField>
    </div>
  );
}
