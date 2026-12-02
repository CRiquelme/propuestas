import {
  proposalApplicantSchema,
  proposalDescriptionSchema,
  proposalEmailSchema,
} from "@/features/proposals/api/schemas/proposal-data";
import { updateProposalField } from "@/features/proposals/lib/editor/proposal-fields";
import type { FieldErrors, Proposal, ProposalDataField } from "@/types";

const schemas = {
  applicant: proposalApplicantSchema,
  email: proposalEmailSchema,
  description: proposalDescriptionSchema,
} as const;

export function validateProposalDataField(
  field: ProposalDataField,
  value: string,
): { error?: string; parsed: string | null } {
  const parsed = schemas[field].safeParse(value);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message;
    if (message) return { error: message, parsed: value };
    return { parsed: value };
  }
  return { parsed: parsed.data };
}

export function applyProposalDataField(
  proposal: Proposal,
  field: ProposalDataField,
  value: string,
): { proposal?: Proposal; error?: string } {
  const result = validateProposalDataField(field, value);
  if (result.error) return { error: result.error };
  const parsedValue = result.parsed ?? "";
  return {
    proposal: updateProposalField(proposal, field, parsedValue),
  };
}

export function mergeFieldError(
  current: FieldErrors,
  field: string,
  error: string | undefined,
): FieldErrors {
  const next: FieldErrors = {};
  for (const [key, value] of Object.entries(current)) {
    if (key !== field) next[key] = value;
  }
  if (error) next[field] = error;
  return next;
}
