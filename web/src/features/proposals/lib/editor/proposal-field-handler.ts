import type { ChangeEventHandler } from "react";
import { updateProposalField } from "@/features/proposals/lib/editor/proposal-fields";
import type { EditableField, Proposal } from "@/features/proposals/types";

export function createProposalFieldHandler(
  proposal: Proposal,
  field: EditableField,
  onChange: (proposal: Proposal) => void,
): ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement> {
  return (event) => {
    onChange(updateProposalField(proposal, field, event.currentTarget.value));
  };
}
