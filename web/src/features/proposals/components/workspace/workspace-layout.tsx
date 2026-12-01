"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { messages } from "@/i18n/es";
import { ProposalSidebar } from "@/features/proposals/components/sidebar/sidebar";
import { WorkspaceHeader } from "@/features/proposals/components/workspace/workspace-header";
import type { WorkspaceLayoutProps } from "@/features/proposals/types";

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
}: WorkspaceLayoutProps) {
  return (
    <SidebarProvider className="h-svh min-h-svh overflow-hidden [--sidebar-width:18rem]">
      <ProposalSidebar
        proposals={proposals}
        currentProposalId={currentProposalId}
        showLogout={showLogout}
        logoutPending={logoutPending}
        onSelect={onSelect}
        onCreate={onCreate}
        onLogout={onLogout}
        isCreating={isCreating}
      />
      <SidebarInset
        id="contenido-principal"
        tabIndex={-1}
        className="min-h-0 overflow-hidden bg-background"
      >
        <ScrollArea className="min-h-0 flex-1 overscroll-contain">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-8 md:py-11">
            <div className="md:hidden">
              <SidebarTrigger
                aria-label={messages.proposals.sidebar.openMobile}
                className="md:hidden"
              />
            </div>
            <WorkspaceHeader showLogoutError={showLogoutError} />
            {children}
          </div>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  );
}
