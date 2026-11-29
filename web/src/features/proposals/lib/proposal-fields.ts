import type { EditableField, Proposal } from "@/features/proposals/types";

export function fieldValue(value: string | null): string {
  return value ?? "";
}

export function updateProposalField(
  proposal: Proposal,
  field: EditableField,
  value: string,
): Proposal {
  const nextValue = field === "title" ? value : value || null;
  return { ...proposal, [field]: nextValue };
}
