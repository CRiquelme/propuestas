import {
  calculateProposalItemsCost,
  isCompleteProposalItem,
} from "@/features/proposals/lib/items/items";
import { proposalKeysFor } from "@/features/proposals/api/query-keys";
import { calculateProposalTotals } from "@/features/proposals/lib/totals/totals";
import type { ProposalDataSource } from "@/features/proposals/api/data-source";
import type { AuthUser } from "@/features/auth/api";
import type { Proposal, ProposalItem, TaxRate } from "@/features/proposals/types";

const trialTaxRates: TaxRate[] = [
  { year: 2026, vat_basis_points: 1_900, withholding_basis_points: 1_525 },
  { year: 2027, vat_basis_points: 1_900, withholding_basis_points: 1_600 },
  { year: 2028, vat_basis_points: 1_900, withholding_basis_points: 1_700 },
];

const trialUser: AuthUser = { id: 0, name: "Invitado", email: "" };
let sessionCount = 0;

function itemCost(item: ProposalItem): number {
  if (!isCompleteProposalItem(item) || item.hours === null) return 0;
  return Math.round(item.hours * item.hourly_rate);
}

function enteredAmount(proposal: Proposal): number {
  return Math.round(calculateProposalItemsCost(proposal.items));
}

function withCalculations(proposal: Proposal): Proposal {
  const items = proposal.items.map((item) => ({ ...item, cost: itemCost(item) }));
  const rate = trialTaxRates.find((entry) => entry.year === proposal.tax_year);
  const totals =
    rate === undefined
      ? proposal.totals
      : calculateProposalTotals(
          {
            documentType: proposal.document_type,
            amountBasis: proposal.amount_basis,
            enteredAmount: enteredAmount({ ...proposal, items }),
            taxYear: proposal.tax_year,
          },
          trialTaxRates,
        );
  return { ...proposal, items, totals, updated_at: new Date().toISOString() };
}

function findProposal(proposals: Map<number, Proposal>, proposalId: number): Proposal {
  const proposal = proposals.get(proposalId);
  if (proposal === undefined) throw new Error("No se encontró la propuesta.");
  return proposal;
}

function sortedProposals(proposals: Map<number, Proposal>): Proposal[] {
  return [...proposals.values()].sort(
    (left, right) =>
      (right.updated_at ?? "").localeCompare(left.updated_at ?? "") || right.id - left.id,
  );
}

function saveProposal(proposals: Map<number, Proposal>, proposal: Proposal): Proposal {
  const saved = withCalculations(proposal);
  proposals.set(saved.id, saved);
  return saved;
}

function initialProposal(proposalId: number, itemId: number): Proposal {
  const rate = trialTaxRates[0];
  if (rate === undefined) throw new Error("No hay tasas de prueba configuradas.");
  return {
    id: proposalId,
    title: "Nueva propuesta",
    applicant: null,
    email: null,
    description: null,
    hourly_rate: 20_000,
    document_type: "invoice",
    amount_basis: "net",
    tax_year: rate.year,
    vat_basis_points: rate.vat_basis_points,
    withholding_basis_points: rate.withholding_basis_points,
    totals: { net: 0, vat: 0, total: 0 },
    updated_at: null,
    items: [{ id: itemId, work: null, hours: null, hourly_rate: 20_000, cost: 0 }],
  };
}

function addTrialItem(
  proposals: Map<number, Proposal>,
  current: Proposal,
  item: ProposalItem,
): void {
  proposals.set(current.id, withCalculations({ ...current, items: [...current.items, item] }));
}

function replaceTrialItems(
  proposals: Map<number, Proposal>,
  proposalId: number,
  update: (items: ProposalItem[]) => ProposalItem[],
): void {
  const current = findProposal(proposals, proposalId);
  proposals.set(proposalId, withCalculations({ ...current, items: update(current.items) }));
}

export function createTrialDataSource(): ProposalDataSource {
  sessionCount += 1;
  const keys = proposalKeysFor("trial", String(sessionCount));
  const proposals = new Map<number, Proposal>();
  let nextProposalId = 1;
  let nextItemId = 1;

  return {
    scope: "trial",
    keys,
    list: () => Promise.resolve(sortedProposals(proposals)),
    get: (proposalId) => Promise.resolve(findProposal(proposals, proposalId)),
    create: () =>
      Promise.resolve(saveProposal(proposals, initialProposal(nextProposalId++, nextItemId++))),
    update: (proposal) => Promise.resolve(saveProposal(proposals, proposal)),
    addItem: (proposal) => {
      const item: ProposalItem = {
        id: nextItemId++,
        work: null,
        hours: null,
        hourly_rate: proposal.hourly_rate,
        cost: 0,
      };
      const current = proposals.get(proposal.id);
      if (current !== undefined) addTrialItem(proposals, current, item);
      return Promise.resolve(item);
    },
    removeItem: (proposalId, itemId) => {
      replaceTrialItems(proposals, proposalId, (items) =>
        items.filter((item) => item.id !== itemId),
      );
      return Promise.resolve();
    },
    remove: (proposalId) => {
      proposals.delete(proposalId);
      return Promise.resolve();
    },
    taxRates: () => Promise.resolve(trialTaxRates),
    currentUser: () => Promise.resolve(trialUser),
    logout: () => Promise.resolve(),
  };
}
