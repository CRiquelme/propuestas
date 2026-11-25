import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ProposalEditor } from "@/features/proposals/proposal-editor";
import type { ApiResponse, Proposal } from "@/features/proposals/proposal-types";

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
  const response = await fetch(
    `${serverApiBaseUrl}/api/proposals/${encodeURIComponent(proposalId)}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    notFound();
  }

  const result = (await response.json()) as ApiResponse<Proposal>;

  const listResponse = await fetch(serverApiBaseUrl + "/api/proposals", { cache: "no-store" });
  const proposals = listResponse.ok ? ((await listResponse.json()) as ApiResponse<Proposal[]>).data : [];

  return <ProposalEditor initialProposal={result.data} initialProposals={proposals} apiBaseUrl={clientApiBaseUrl} />;
}