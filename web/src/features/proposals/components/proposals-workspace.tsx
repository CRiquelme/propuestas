"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ProposalEditor } from "@/features/proposals/components/editor";
import {
  ProposalSidebar,
  ProposalSidebarMobileTrigger,
} from "@/features/proposals/components/sidebar";
import { useProposalsWorkspace } from "@/features/proposals/hooks/use-proposals-workspace";

type Props = { apiBaseUrl: string; trial?: boolean };

export function ProposalsWorkspace({ apiBaseUrl, trial = false }: Props) {
  const workspace = useProposalsWorkspace({ apiBaseUrl, trial });

  if (workspace.authLoading) return <main className="p-8">Cargando sesión...</main>;

  return (
    <SidebarProvider className="min-h-screen [--sidebar-width:18rem]">
      <ProposalSidebar
        proposals={workspace.proposals}
        currentProposalId={workspace.selected?.id ?? null}
        onSelect={workspace.select}
        onCreate={workspace.create}
        isCreating={workspace.isCreating}
      />
      <SidebarInset className="mx-auto min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
        <div className="md:hidden">
          <ProposalSidebarMobileTrigger />
        </div>
        <header className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p>
              <h1 className="text-3xl font-semibold tracking-tight">Propuestas</h1>
            </div>
            {workspace.trial ? null : (
              <Button
                variant="outline"
                onClick={workspace.logout}
                disabled={workspace.logoutPending}
              >
                Cerrar sesión
              </Button>
            )}
          </div>
          {!workspace.trial && workspace.logoutError ? (
            <p role="alert" className="text-sm text-destructive">
              No se pudo cerrar la sesión.
            </p>
          ) : null}
        </header>
        {workspace.selected === null ? (
          <Card>
            <CardHeader>
              <CardTitle>
                <h2 className="text-xl font-semibold">
                  {workspace.proposals.length > 0
                    ? "Selecciona una propuesta o crea una nueva"
                    : "Crea una propuesta"}
                </h2>
              </CardTitle>
              <CardDescription>
                Agrega un trabajo y estima las horas para calcular su costo.
              </CardDescription>
            </CardHeader>
            {workspace.createError ? (
              <CardContent>
                <p role="alert" className="text-sm text-destructive">
                  No se pudo crear la propuesta. Inténtalo nuevamente.
                </p>
              </CardContent>
            ) : null}
          </Card>
        ) : (
          <ProposalEditor
            key={workspace.selected.id}
            initialProposal={workspace.selected}
            source={workspace.source}
            onDeleted={workspace.forget}
          />
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
