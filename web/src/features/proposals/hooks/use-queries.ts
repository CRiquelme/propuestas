"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import type { Proposal, ProposalDataSource, TaxRate } from "@/types";

const proposalStaleTime = 60_000;

function transient(source: ProposalDataSource) {
  return source.scope === "trial" ? { gcTime: 0 } : {};
}

export function proposalListQueryOptions(source: ProposalDataSource, initialData: Proposal[]) {
  return queryOptions({
    queryKey: source.keys.list(),
    queryFn: () => source.list(),
    initialData,
    staleTime: proposalStaleTime,
    ...transient(source),
  });
}

export function proposalQueryOptions(
  source: ProposalDataSource,
  proposalId: number,
  initialData: Proposal,
) {
  return queryOptions({
    queryKey: source.keys.detail(proposalId),
    queryFn: () => source.get(proposalId),
    initialData,
    staleTime: proposalStaleTime,
    ...transient(source),
  });
}

export function taxRatesQueryOptions(source: ProposalDataSource, initialData?: TaxRate[]) {
  return queryOptions({
    queryKey: source.keys.taxRates,
    queryFn: () => source.taxRates(),
    ...(initialData === undefined ? {} : { initialData }),
    staleTime: proposalStaleTime,
    ...transient(source),
  });
}

export function useProposalsQuery(
  source: ProposalDataSource,
  initialData: Proposal[],
  enabled = true,
) {
  const options = proposalListQueryOptions(source, initialData);
  return useQuery({ ...options, enabled, staleTime: enabled ? 0 : proposalStaleTime });
}

export function useProposalQuery(
  source: ProposalDataSource,
  proposalId: number,
  initialData: Proposal,
) {
  return useQuery(proposalQueryOptions(source, proposalId, initialData));
}

