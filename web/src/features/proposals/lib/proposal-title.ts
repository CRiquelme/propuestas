import { commonCopy } from "@/lib/copy";
export function proposalTitle(title: string): string {
  return title || commonCopy.newProposal;
}
