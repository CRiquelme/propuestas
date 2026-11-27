import {
  addProposalItem,
  createProposal,
  deleteProposal,
  getCurrentUser,
  getProposal,
  getProposals,
  getTaxRates,
  logout,
  removeProposalItem,
  updateProposal,
  type AuthUser,
} from "@/features/proposals/api";
import { proposalKeysFor, type ProposalKeys, type QueryScope } from "@/features/proposals/lib/query-keys";
import type { Proposal, ProposalItem, TaxRate } from "@/features/proposals/types";

export type ProposalDataSource = {
  scope: QueryScope;
  keys: ProposalKeys;
  list: () => Promise<Proposal[]>;
  get: (proposalId: number) => Promise<Proposal>;
  create: () => Promise<Proposal>;
  update: (proposal: Proposal) => Promise<Proposal>;
  addItem: (proposal: Proposal) => Promise<ProposalItem>;
  removeItem: (proposalId: number, itemId: number) => Promise<void>;
  remove: (proposalId: number) => Promise<void>;
  taxRates: () => Promise<TaxRate[]>;
  currentUser: () => Promise<AuthUser>;
  logout: () => Promise<void>;
};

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
