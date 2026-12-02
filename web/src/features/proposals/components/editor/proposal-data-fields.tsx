"use client";
import { FormField } from "@/components/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useProposalDataFields } from "@/features/proposals/hooks/use-proposal-data-fields";
import { messages } from "@/i18n/es";
import type { ProposalDataFieldsProps } from "@/types";

export function ProposalDataFields({ proposal, onChange }: ProposalDataFieldsProps) {
  const {
    applicantProps,
    emailProps,
    descriptionProps,
    applicantError,
    emailError,
    descriptionError,
    applicantInvalid,
    emailInvalid,
    descriptionInvalid,
    applicantDescribedBy,
    emailDescribedBy,
    descriptionDescribedBy,
  } = useProposalDataFields(proposal, onChange);

  return (
    <div className="grid gap-4 px-4">
      <div className="grid gap-4 xl:grid-cols-2">
        <FormField id="applicant" label={messages.editor.header.applicant} error={applicantError}>
          <Input
            id="applicant"
            aria-invalid={applicantInvalid}
            aria-describedby={applicantDescribedBy}
            {...applicantProps}
          />
        </FormField>
        <FormField id="email" label={messages.common.email} error={emailError}>
          <Input
            id="email"
            type="email"
            spellCheck={false}
            aria-invalid={emailInvalid}
            aria-describedby={emailDescribedBy}
            {...emailProps}
          />
        </FormField>
      </div>
      <FormField
        id="description"
        label={messages.editor.header.description}
        error={descriptionError}
      >
        <Textarea
          id="description"
          aria-invalid={descriptionInvalid}
          aria-describedby={descriptionDescribedBy}
          {...descriptionProps}
        />
      </FormField>
    </div>
  );
}
