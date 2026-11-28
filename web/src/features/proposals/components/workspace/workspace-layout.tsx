"use client";

import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
  ProposalSidebar,
  ProposalSidebarMobileTrigger,
} from "@/features/proposals/components/sidebar/sidebar";
import { WorkspaceHeader } from "@/features/proposals/components/workspace/workspace-header";
import type { Proposal } from "@/features/proposals/types";

type Props = {
  proposals: Proposal[];
  currentProposalId: number | null;
  isCreating: boolean;
  showLogout: boolean;
  logoutPending: boolean;
  showLogoutError: boolean;
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
  onLogout: () => void;
  children: ReactNode;
};

export function WorkspaceLayout({
  children,
  proposals,
  currentProposalId,
  isCreating,
  showLogout,
  logoutPending,
  showLogoutError,
  onSelect,
  onCreate,
  onLogout,
}: Props) {
  return (
    <SidebarProvider className="min-h-screen [--sidebar-width:18rem]">
      <ProposalSidebar
        proposals={proposals}
        currentProposalId={currentProposalId}
        onSelect={onSelect}
        onCreate={onCreate}
        isCreating={isCreating}
      />
      <SidebarInset id="contenido-principal" tabIndex={-1} className="min-h-screen bg-background">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
          <div className="md:hidden">
            <ProposalSidebarMobileTrigger />
          </div>
          <WorkspaceHeader
            showLogout={showLogout}
            logoutPending={logoutPending}
            showLogoutError={showLogoutError}
            onLogout={onLogout}
          />
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
