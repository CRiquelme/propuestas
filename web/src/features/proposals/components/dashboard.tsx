"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ProposalSidebar, ProposalSidebarMobileTrigger } from "@/features/proposals/components/sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { createProposal } from "@/features/proposals/api";
import { proposalKeys } from "@/features/proposals/lib/query-keys";
import { upsertProposalInList } from "@/features/proposals/lib/proposal-cache";
import { useProposalsQuery } from "@/features/proposals/hooks/use-queries";
import type { Proposal } from "@/features/proposals/types";

type ProposalDashboardProps = { initialProposals: Proposal[]; apiBaseUrl: string };

export function ProposalDashboard({ initialProposals, apiBaseUrl }: ProposalDashboardProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const proposalsQuery = useProposalsQuery(apiBaseUrl, initialProposals);
  const createMutation = useMutation({
    mutationFn: () => createProposal(apiBaseUrl),
    onSuccess: (created) => {
      queryClient.setQueryData<Proposal[]>(proposalKeys.list(), (current) => upsertProposalInList(current, created));
      router.push("/proposals/" + String(created.id));
    },
  });

  return (
    <SidebarProvider className="min-h-screen [--sidebar-width:18rem]">
      <ProposalSidebar proposals={proposalsQuery.data} onCreate={() => { createMutation.mutate(); }} isCreating={createMutation.isPending} />
      <SidebarInset className="mx-auto min-h-screen max-w-4xl flex-col gap-8 px-6 py-12">
        <div className="md:hidden"><ProposalSidebarMobileTrigger /></div>
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p>
          <h1 className="text-3xl font-semibold tracking-tight">Propuestas</h1>
        </header>
        <section className="flex flex-col items-start gap-4 rounded-xl border bg-card p-8 text-card-foreground shadow-sm">
          <h2 className="text-xl font-semibold">{proposalsQuery.data.length > 0 ? "Selecciona una propuesta o crea una nueva" : "Crea una propuesta"}</h2>
          <p className="max-w-prose text-sm text-muted-foreground">Agrega un trabajo y estima las horas para calcular su costo.</p>
          {createMutation.isError ? <p role="alert" className="text-sm text-destructive">No se pudo crear la propuesta. Inténtalo nuevamente.</p> : null}
        </section>
      </SidebarInset>
    </SidebarProvider>
  );
}
