"use client";

import { useState, type ChangeEvent, type FocusEvent } from "react";
import {
  applyProposalDataField,
  mergeFieldError,
  validateProposalDataField,
} from "@/features/proposals/lib/editor/proposal-data-validation";
import { fieldValue } from "@/features/proposals/lib/editor/proposal-fields";
import { ariaInvalid } from "@/shared/format/aria";
import type { FieldErrors, Proposal, ProposalDataField, ProposalDataFieldsDraft } from "@/types";

function draftFromProposal(proposal: Proposal): ProposalDataFieldsDraft {
  return {
    applicant: fieldValue(proposal.applicant),
    email: fieldValue(proposal.email),
    description: fieldValue(proposal.description),
  };
}

export function useProposalDataFields(proposal: Proposal, onChange: (proposal: Proposal) => void) {
  const [loadedId, setLoadedId] = useState(proposal.id);
  const [draft, setDraft] = useState<ProposalDataFieldsDraft>(() => draftFromProposal(proposal));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ProposalDataField, boolean>>>({});

  if (loadedId !== proposal.id) {
    setLoadedId(proposal.id);
    setDraft(draftFromProposal(proposal));
    setErrors({});
    setTouched({});
  }

  function handleChange(field: ProposalDataField, value: string): void {
    setDraft((current) => ({ ...current, [field]: value }));
    const result = applyProposalDataField(proposal, field, value);
    const { error, proposal: nextProposal } = result;
    if (error) {
      if (touched[field] || errors[field]) {
        setErrors((current) => mergeFieldError(current, field, error));
      }
      return;
    }
    setErrors((current) => mergeFieldError(current, field, undefined));
    if (nextProposal) onChange(nextProposal);
  }

  function handleBlur(field: ProposalDataField, value: string): void {
    setTouched((current) => ({ ...current, [field]: true }));
    const validated = validateProposalDataField(field, value);
    setErrors((current) => mergeFieldError(current, field, validated.error));
  }

  function fieldProps(field: ProposalDataField) {
    return {
      value: draft[field],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        handleChange(field, event.currentTarget.value);
      },
      onBlur: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        handleBlur(field, event.currentTarget.value);
      },
    };
  }

  const { applicant: applicantError, email: emailError, description: descriptionError } = errors;

  return {
    applicantProps: fieldProps("applicant"),
    emailProps: fieldProps("email"),
    descriptionProps: fieldProps("description"),
    applicantError: applicantError ?? null,
    emailError: emailError ?? null,
    descriptionError: descriptionError ?? null,
    applicantInvalid: ariaInvalid(Boolean(applicantError)),
    emailInvalid: ariaInvalid(Boolean(emailError)),
    descriptionInvalid: ariaInvalid(Boolean(descriptionError)),
    applicantDescribedBy: applicantError ? "applicant-error" : undefined,
    emailDescribedBy: emailError ? "email-error" : undefined,
    descriptionDescribedBy: descriptionError ? "description-error" : undefined,
  };
}
