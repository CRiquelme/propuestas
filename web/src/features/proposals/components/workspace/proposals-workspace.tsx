"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
  ProposalSidebar,
  ProposalSidebarMobileTrigger,
} from "@/features/proposals/components/sidebar/sidebar";
import { WorkspaceContent } from "@/features/proposals/components/workspace/workspace-content";
import { WorkspaceHeader } from "@/features/proposals/components/workspace/workspace-header";
import { useProposalsWorkspace } from "@/features/proposals/hooks/use-proposals-workspace";

type Props = { apiBaseUrl: string; trial?: boolean };

export function ProposalsWorkspace({ apiBaseUrl, trial = false }: Props) {
  const {
    authLoading,
    proposals,
    currentProposalId,
    selected,
    source,
    isCreating,
    showLogout,
    logoutPending,
    showLogoutError,
    emptyTitle,
    showCreateError,
    onSelect,
    onCreate,
    onDeleted,
    onLogout,
  } = useProposalsWorkspace({ apiBaseUrl, trial });

  if (authLoading) return <main className="p-8">Cargando sesión...</main>;

  return (
    <SidebarProvider className="min-h-screen [--sidebar-width:18rem]">
      <ProposalSidebar
        proposals={proposals}
        currentProposalId={currentProposalId}
        onSelect={onSelect}
        onCreate={onCreate}
        isCreating={isCreating}
      />
      <SidebarInset className="mx-auto min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
        <div className="md:hidden">
          <ProposalSidebarMobileTrigger />
        </div>
        <WorkspaceHeader
          showLogout={showLogout}
          logoutPending={logoutPending}
          showLogoutError={showLogoutError}
          onLogout={onLogout}
        />
        <WorkspaceContent
          selected={selected}
          source={source}
          emptyTitle={emptyTitle}
          showCreateError={showCreateError}
          onDeleted={onDeleted}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
