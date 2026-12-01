import {
  addProposalItem,
  createProposal,
  deleteProposal,
  getProposal,
  getProposals,
  getTaxRates,
  removeProposalItem,
  updateProposal,
} from "@/features/proposals/api";
import { getCurrentUser, logout } from "@/features/auth/api";
import { proposalKeysFor } from "@/features/proposals/api/query-keys";
import type { ProposalDataSource } from "@/types";
export function createHttpDataSource(apiBaseUrl: string): ProposalDataSource {
  const keys = proposalKeysFor("real");
  return {
    scope: "real",
    keys,
    list: () => getProposals(apiBaseUrl),
    get: (proposalId) => getProposal(apiBaseUrl, String(proposalId)),
    create: () => createProposal(apiBaseUrl),
    update: (proposal) => updateProposal(apiBaseUrl, proposal),
    addItem: (proposal) => addProposalItem(apiBaseUrl, proposal),
    removeItem: (proposalId, itemId) => removeProposalItem(apiBaseUrl, proposalId, itemId),
    remove: (proposalId) => deleteProposal(apiBaseUrl, proposalId),
    taxRates: () => getTaxRates(apiBaseUrl),
    currentUser: () => getCurrentUser(apiBaseUrl),
    logout: () => logout(apiBaseUrl),
  };
}
