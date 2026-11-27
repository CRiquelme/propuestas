"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { redirect, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { createProposal, getCurrentUser, logout } from "@/features/proposals/api";
import { ProposalEditor } from "@/features/proposals/components/editor";
import { ProposalSidebar, ProposalSidebarMobileTrigger } from "@/features/proposals/components/sidebar";
import { useProposalsQuery } from "@/features/proposals/hooks/use-queries";
import { useLastOpenedId, lastOpenedKey, writeLastOpened } from "@/features/proposals/lib/last-opened";
import { proposalKeys } from "@/features/proposals/lib/query-keys";
import { upsertProposalInList } from "@/features/proposals/lib/proposal-cache";
import { usePendingOpenId } from "@/lib/use-pending-open-id";
import type { Proposal } from "@/features/proposals/types";

export function ProposalsWorkspace({ apiBaseUrl }: { apiBaseUrl: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const auth = useQuery({ queryKey: ["auth", "me"], queryFn: () => getCurrentUser(apiBaseUrl), retry: false, staleTime: 60_000 });
  const userId = auth.data?.id;
  const proposalsQuery = useProposalsQuery(apiBaseUrl, [], auth.isSuccess);
  const rememberedId = useLastOpenedId(userId);
  const pendingOpenId = usePendingOpenId();
  const creatingRef = useRef(false);
  const [overrideId, setOverrideId] = useState<number | null | undefined>(undefined);
  const requestedId = overrideId === undefined ? pendingOpenId : overrideId;
  const selectedId = requestedId ?? rememberedId;
  const selected = selectedId === null ? null : proposalsQuery.data.find((proposal) => proposal.id === selectedId) ?? null;

  const createMutation = useMutation({
    mutationFn: () => createProposal(apiBaseUrl),
    onSuccess: (created) => {
      creatingRef.current = false;
      queryClient.setQueryData<Proposal[]>(proposalKeys.list(), (current) => upsertProposalInList(current, created));
      if (userId !== undefined) writeLastOpened(window.localStorage, lastOpenedKey(userId), created.id);
      setOverrideId(created.id);
    },
    onError: () => {
      creatingRef.current = false;
    },
  });
  const logoutMutation = useMutation({
    mutationFn: () => logout(apiBaseUrl),
    onSuccess: () => {
      queryClient.clear();
      setOverrideId(null);
      router.replace("/login");
      router.refresh();
    },
  });

  if (auth.isLoading) return <main className="p-8">Cargando sesión...</main>;
  if (auth.isError) redirect("/login");

  function create(): void {
    if (creatingRef.current) return;
    creatingRef.current = true;
    createMutation.mutate();
  }

  function select(proposalId: number): void {
    if (userId !== undefined) writeLastOpened(window.localStorage, lastOpenedKey(userId), proposalId);
    setOverrideId(proposalId);
  }

  function forget(): void {
    if (userId !== undefined) writeLastOpened(window.localStorage, lastOpenedKey(userId), null);
    setOverrideId(null);
  }

  return <SidebarProvider className="min-h-screen [--sidebar-width:18rem]">
    <ProposalSidebar
      proposals={proposalsQuery.data}
      currentProposalId={selected?.id ?? null}
      onSelect={select}
      onCreate={() => { create(); }}
      isCreating={createMutation.isPending}
    />
    <SidebarInset className="mx-auto min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
      <div className="md:hidden"><ProposalSidebarMobileTrigger /></div>
      <header className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p><h1 className="text-3xl font-semibold tracking-tight">Propuestas</h1></div>
          <Button variant="outline" onClick={() => { logoutMutation.mutate(); }} disabled={logoutMutation.isPending}>Cerrar sesión</Button>
        </div>
        {logoutMutation.isError ? <p role="alert" className="text-sm text-destructive">No se pudo cerrar la sesión.</p> : null}
      </header>
      {selected === null ? <section className="flex flex-col items-start gap-4 rounded-xl border bg-card p-8 text-card-foreground shadow-sm">
        <h2 className="text-xl font-semibold">{proposalsQuery.data.length > 0 ? "Selecciona una propuesta o crea una nueva" : "Crea una propuesta"}</h2>
        <p className="max-w-prose text-sm text-muted-foreground">Agrega un trabajo y estima las horas para calcular su costo.</p>
        {createMutation.isError ? <p role="alert" className="text-sm text-destructive">No se pudo crear la propuesta. Inténtalo nuevamente.</p> : null}
      </section> : <ProposalEditor
        key={selected.id}
        initialProposal={selected}
        apiBaseUrl={apiBaseUrl}
        onDeleted={forget}
      />}
    </SidebarInset>
  </SidebarProvider>;
}
