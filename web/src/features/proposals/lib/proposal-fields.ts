import { editorCopy } from "@/features/proposals/lib/copy/editor";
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

export function headerToggleLabel(expanded: boolean): string {
  return expanded ? editorCopy.header.hide : editorCopy.header.show;
}
