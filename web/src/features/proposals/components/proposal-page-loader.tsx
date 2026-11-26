"use client";

import { redirect } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ProposalEditor } from "@/features/proposals/components/editor";
import { getCurrentUser, getProposal, getProposals, getTaxRates } from "@/features/proposals/api";
import { proposalKeys } from "@/features/proposals/lib/query-keys";
import type { Proposal } from "@/features/proposals/types";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export function ProposalPageLoader({ proposalId }: { proposalId: string }) {
  const auth = useQuery({ queryKey: ["auth", "me"], queryFn: () => getCurrentUser(apiUrl), retry: false, staleTime: 60_000 });
  const proposal = useQuery({ queryKey: proposalKeys.detail(Number(proposalId)), queryFn: () => getProposal(apiUrl, proposalId), enabled: auth.isSuccess, retry: false });
  const proposals = useQuery({ queryKey: proposalKeys.list(), queryFn: () => getProposals(apiUrl), enabled: auth.isSuccess, initialData: [] as Proposal[] });
  const taxRates = useQuery({ queryKey: proposalKeys.taxRates, queryFn: () => getTaxRates(apiUrl), enabled: auth.isSuccess, initialData: [] });

  if (auth.isError) redirect("/login");
  if (auth.isLoading || proposal.isLoading) return <main className="p-8">Cargando propuesta...</main>;
  if (proposal.isError || !proposal.data) return <main className="p-8"><h1 className="text-xl font-semibold">No se encontró la propuesta</h1><Link className="underline" href="/">Volver a propuestas</Link></main>;
  return <ProposalEditor key={proposal.data.id} initialProposal={proposal.data} initialProposals={proposals.data} apiBaseUrl={apiUrl} initialTaxRates={taxRates.data} />;
}
