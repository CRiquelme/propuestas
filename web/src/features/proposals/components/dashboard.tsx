"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { redirect, useRouter } from "next/navigation";
import { ProposalSidebar, ProposalSidebarMobileTrigger } from "@/features/proposals/components/sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { createProposal, getCurrentUser, logout } from "@/features/proposals/api";
import { proposalKeys } from "@/features/proposals/lib/query-keys";
import { upsertProposalInList } from "@/features/proposals/lib/proposal-cache";
import { useProposalsQuery } from "@/features/proposals/hooks/use-queries";
import type { Proposal } from "@/features/proposals/types";
import { Button } from "@/components/ui/button";

type ProposalDashboardProps = { initialProposals: Proposal[]; apiBaseUrl: string };

export function ProposalDashboard({ initialProposals, apiBaseUrl }: ProposalDashboardProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const authQuery = useQuery({ queryKey: ["auth", "me"], queryFn: () => getCurrentUser(apiBaseUrl), retry: false, staleTime: 60_000 });
  const proposalsQuery = useProposalsQuery(apiBaseUrl, initialProposals, authQuery.isSuccess);
  const createMutation = useMutation({
    mutationFn: () => createProposal(apiBaseUrl),
    onSuccess: (created) => {
      queryClient.setQueryData<Proposal[]>(proposalKeys.list(), (current) => upsertProposalInList(current, created));
      router.push("/proposals/" + String(created.id));
    },
  });
  const logoutMutation = useMutation({ mutationFn: () => logout(apiBaseUrl), onSuccess: () => { queryClient.clear(); router.replace("/login"); router.refresh(); } });

  if (authQuery.isLoading) return <main className="p-8">Cargando sesión...</main>;
  if (authQuery.isError) redirect("/login");

  return (
    <SidebarProvider className="min-h-screen [--sidebar-width:18rem]">
      <ProposalSidebar proposals={proposalsQuery.data} onCreate={() => { createMutation.mutate(); }} isCreating={createMutation.isPending} />
      <SidebarInset className="mx-auto min-h-screen max-w-4xl flex-col gap-8 px-6 py-12">
        <div className="md:hidden"><ProposalSidebarMobileTrigger /></div>
        <header className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p><h1 className="text-3xl font-semibold tracking-tight">Propuestas</h1></div>
            <Button variant="outline" onClick={() => { logoutMutation.mutate(); }} disabled={logoutMutation.isPending}>Cerrar sesión</Button>
          </div>
          {logoutMutation.isError ? <p role="alert" className="text-sm text-destructive">No se pudo cerrar la sesión.</p> : null}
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
