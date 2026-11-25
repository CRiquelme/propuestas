import { Suspense } from "react";
import { connection } from "next/server";
import { ProposalDashboard } from "@/features/proposals/proposal-dashboard";
import { getProposals } from "@/features/proposals/api";
import type { Proposal } from "@/features/proposals/proposal-types";

const apiUrl = process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function Home() {
  return (
    <Suspense fallback={<main className="p-8">Cargando propuestas...</main>}>
      <ProposalList />
    </Suspense>
  );
}

async function ProposalList() {
  await connection();
  let proposals: Proposal[] = [];
  try { proposals = await getProposals(apiUrl); } catch { proposals = []; }
  return <ProposalDashboard initialProposals={proposals} apiBaseUrl={process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"} />;
}
