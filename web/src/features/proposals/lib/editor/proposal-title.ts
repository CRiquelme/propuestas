import { messages } from "@/i18n/es";
export function proposalTitle(title: string): string {
  return title || messages.common.newProposal;
}
