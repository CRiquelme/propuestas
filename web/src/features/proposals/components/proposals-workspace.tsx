"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { redirect, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ProposalEditor } from "@/features/proposals/components/editor";
import { ProposalSidebar, ProposalSidebarMobileTrigger } from "@/features/proposals/components/sidebar";
import { createHttpDataSource, type ProposalDataSource } from "@/features/proposals/api/data-source";
import { useProposalsQuery } from "@/features/proposals/hooks/use-queries";
import { useLastOpenedId, lastOpenedKey, writeLastOpened } from "@/features/proposals/lib/last-opened";
import { upsertProposalInList } from "@/features/proposals/lib/proposal-cache";
import { createTrialDataSource } from "@/features/proposals/api/trial-data-source";
import { usePendingOpenRequest } from "@/features/proposals/hooks/use-pending-open-id";
import type { Proposal } from "@/features/proposals/types";

type Props = { apiBaseUrl: string; trial?: boolean };

export function ProposalsWorkspace({ apiBaseUrl, trial = false }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [source] = useState<ProposalDataSource>(() => trial ? createTrialDataSource() : createHttpDataSource(apiBaseUrl));
  const auth = useQuery({ queryKey: ["auth", "me"], queryFn: () => source.currentUser(), retry: false, staleTime: 60_000, enabled: !trial });
  const userId = auth.data?.id;
  const proposalsQuery = useProposalsQuery(source, [], !trial ? auth.isSuccess : true);
  const rememberedId = useLastOpenedId(trial ? undefined : userId);
  const pendingRequest = usePendingOpenRequest();
  const creatingRef = useRef(false);
  const [overrideId, setOverrideId] = useState<number | null | undefined>(undefined);
  const requestedId = trial ? overrideId : overrideId !== undefined ? overrideId : pendingRequest === null ? undefined : pendingRequest.kind === "id" ? pendingRequest.id : null;
  const selectedId = requestedId === undefined ? rememberedId : requestedId;
  const selected = selectedId === null ? null : proposalsQuery.data.find((proposal) => proposal.id === selectedId) ?? null;

  const createMutation = useMutation({
    mutationFn: () => source.create(),
    onSuccess: (created) => {
      creatingRef.current = false;
      queryClient.setQueryData<Proposal[]>(source.keys.list(), (current) => upsertProposalInList(current, created));
      if (!trial && userId !== undefined) writeLastOpened(window.localStorage, lastOpenedKey(userId), created.id);
      setOverrideId(created.id);
    },
    onError: () => { creatingRef.current = false; },
  });
  const logoutMutation = useMutation({
    mutationFn: () => source.logout(),
    onSuccess: () => {
      queryClient.clear();
      setOverrideId(null);
      router.replace("/login");
      router.refresh();
    },
  });

  if (!trial && auth.isLoading) return <main className="p-8">Cargando sesión...</main>;
  if (!trial && auth.isError) redirect("/login");

  function create(): void {
    if (creatingRef.current) return;
    creatingRef.current = true;
    createMutation.mutate();
  }

  function select(proposalId: number): void {
    if (!trial && userId !== undefined) writeLastOpened(window.localStorage, lastOpenedKey(userId), proposalId);
    setOverrideId(proposalId);
  }

  function forget(): void {
    if (!trial && userId !== undefined) writeLastOpened(window.localStorage, lastOpenedKey(userId), null);
    setOverrideId(null);
  }

  return <SidebarProvider className="min-h-screen [--sidebar-width:18rem]">
    <ProposalSidebar
      proposals={proposalsQuery.data}
      currentProposalId={selected?.id ?? null}
      onSelect={select}
      onCreate={create}
      isCreating={createMutation.isPending}
    />
    <SidebarInset className="mx-auto min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
      <div className="md:hidden"><ProposalSidebarMobileTrigger /></div>
      <header className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p><h1 className="text-3xl font-semibold tracking-tight">Propuestas</h1></div>
          {trial ? null : <Button variant="outline" onClick={() => { logoutMutation.mutate(); }} disabled={logoutMutation.isPending}>Cerrar sesión</Button>}
        </div>
        {!trial && logoutMutation.isError ? <p role="alert" className="text-sm text-destructive">No se pudo cerrar la sesión.</p> : null}
      </header>
      {selected === null ? <section className="flex flex-col items-start gap-4 rounded-xl border bg-card p-8 text-card-foreground shadow-sm">
        <h2 className="text-xl font-semibold">{proposalsQuery.data.length > 0 ? "Selecciona una propuesta o crea una nueva" : "Crea una propuesta"}</h2>
        <p className="max-w-prose text-sm text-muted-foreground">Agrega un trabajo y estima las horas para calcular su costo.</p>
        {createMutation.isError ? <p role="alert" className="text-sm text-destructive">No se pudo crear la propuesta. Inténtalo nuevamente.</p> : null}
      </section> : <ProposalEditor
        key={selected.id}
        initialProposal={selected}
        source={source}
        onDeleted={forget}
      />}
    </SidebarInset>
  </SidebarProvider>;
}
