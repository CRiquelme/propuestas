import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ProposalEditor } from "@/features/proposals/proposal-editor";
import { getProposal, getProposals, getTaxRates } from "@/features/proposals/api";
import type { Proposal } from "@/features/proposals/proposal-types";

type ProposalPageProps = {
  params: Promise<{ proposalId: string }>;
};

export default function ProposalPage({ params }: ProposalPageProps) {
  return (
    <Suspense fallback={<main className="p-8">Cargando propuesta...</main>}>
      <ProposalDetails params={params} />
    </Suspense>
  );
}

async function ProposalDetails({ params }: ProposalPageProps) {
  await connection();
  const { proposalId } = await params;
  const serverApiBaseUrl =
    process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  const clientApiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  let proposal: Proposal;
  try { proposal = await getProposal(serverApiBaseUrl, proposalId); } catch {
    notFound();
  }
  let proposals: Proposal[] = [];
  try { proposals = await getProposals(serverApiBaseUrl); } catch { proposals = []; }
  const taxRates = await getTaxRates(serverApiBaseUrl).catch(() => []);

  return <ProposalEditor key={proposal.id} initialProposal={proposal} initialProposals={proposals} apiBaseUrl={clientApiBaseUrl} initialTaxRates={taxRates} />;
}
