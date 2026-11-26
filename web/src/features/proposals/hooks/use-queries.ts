"use client";

import { useQuery, queryOptions } from "@tanstack/react-query";
import { getProposal, getProposals, getTaxRates } from "@/features/proposals/api";
import { proposalKeys } from "@/features/proposals/lib/query-keys";
import type { Proposal, TaxRate } from "@/features/proposals/types";

const proposalStaleTime = 60_000;

export function proposalListQueryOptions(apiBaseUrl: string, initialData: Proposal[]) {
  return queryOptions({
    queryKey: proposalKeys.list(),
    queryFn: () => getProposals(apiBaseUrl),
    initialData,
    staleTime: proposalStaleTime,
  });
}

export function proposalQueryOptions(apiBaseUrl: string, proposalId: number, initialData: Proposal) {
  return queryOptions({
    queryKey: proposalKeys.detail(proposalId),
    queryFn: () => getProposal(apiBaseUrl, String(proposalId)),
    initialData,
    staleTime: proposalStaleTime,
  });
}

export function taxRatesQueryOptions(apiBaseUrl: string, initialData: TaxRate[]) {
  return queryOptions({
    queryKey: proposalKeys.taxRates,
    queryFn: () => getTaxRates(apiBaseUrl),
    initialData,
    staleTime: proposalStaleTime,
  });
}

export function useProposalsQuery(apiBaseUrl: string, initialData: Proposal[], enabled = true) {
  const options = proposalListQueryOptions(apiBaseUrl, initialData);
  return useQuery({ ...options, enabled, staleTime: enabled ? 0 : proposalStaleTime });
}

export function useProposalQuery(apiBaseUrl: string, proposalId: number, initialData: Proposal) {
  return useQuery(proposalQueryOptions(apiBaseUrl, proposalId, initialData));
}

export function useTaxRatesQuery(apiBaseUrl: string, initialData: TaxRate[]) {
  return useQuery(taxRatesQueryOptions(apiBaseUrl, initialData));
}
