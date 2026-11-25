"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProposalSidebar } from "@/features/proposals/proposal-sidebar";
import type { ApiResponse, Proposal } from "@/features/proposals/proposal-types";
type ProposalDashboardProps = { initialProposals: Proposal[]; apiBaseUrl: string };
export function ProposalDashboard({ initialProposals, apiBaseUrl }: ProposalDashboardProps) {
  const router = useRouter();
  const [proposals, setProposals] = useState(initialProposals);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function createProposal(): Promise<void> {
    setIsCreating(true);
    setError(null);
    try {
      const response = await fetch(apiBaseUrl + "/api/proposals", { method: "POST", headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("No se pudo crear la propuesta.");
      const created = (await response.json()) as ApiResponse<Proposal>;
      setProposals([created.data, ...proposals]);
      router.push("/proposals/" + String(created.data.id));
    } catch {
      setError("No se pudo crear la propuesta. Inténtalo nuevamente.");
      setIsCreating(false);
    }
  }
  return (
    <div className="flex min-h-screen">
      <ProposalSidebar proposals={proposals} onCreate={() => void createProposal()} isCreating={isCreating} />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p>
          <h1 className="text-3xl font-semibold tracking-tight">Propuestas</h1>
        </header>
        <section className="flex flex-col items-start gap-4 rounded-xl border bg-card p-8 text-card-foreground shadow-sm">
          <h2 className="text-xl font-semibold">Crea una propuesta</h2>
          <p className="max-w-prose text-sm text-muted-foreground">Agrega un trabajo y estima las horas para calcular su costo.</p>
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        </section>
      </main>
    </div>
  );
}