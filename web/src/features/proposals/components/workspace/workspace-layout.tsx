"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { messages } from "@/i18n/es";
import { ProposalSidebar } from "@/features/proposals/components/sidebar/sidebar";
import { WorkspaceHeader } from "@/features/proposals/components/workspace/workspace-header";
import {
  WORKSPACE_CONTENT_CONTAINER_CLASS,
  WORKSPACE_SIDEBAR_INSET_CLASS,
  WORKSPACE_SIDEBAR_PROVIDER_CLASS,
} from "@/features/proposals/lib/workspace/workspace-layout-classes";
import type { WorkspaceLayoutProps } from "@/types";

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
    <SidebarProvider className={WORKSPACE_SIDEBAR_PROVIDER_CLASS}>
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
        className={WORKSPACE_SIDEBAR_INSET_CLASS}
      >
        <ScrollArea className="min-h-0 flex-1 overscroll-contain">
          <div className={WORKSPACE_CONTENT_CONTAINER_CLASS}>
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
