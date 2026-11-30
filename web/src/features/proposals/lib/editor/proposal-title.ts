import { commonCopy } from "@/shared/copy/copy";
export function proposalTitle(title: string): string {
  return title || commonCopy.newProposal;
}
