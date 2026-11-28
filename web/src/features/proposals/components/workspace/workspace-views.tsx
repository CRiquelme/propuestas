"use client";

import type { ReactNode } from "react";
import type { ViewMap } from "@/components/state-view";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
  ProposalSidebar,
  ProposalSidebarMobileTrigger,
} from "@/features/proposals/components/sidebar/sidebar";
import { WorkspaceContent } from "@/features/proposals/components/workspace/workspace-content";
import { WorkspaceEmpty } from "@/features/proposals/components/workspace/workspace-empty";
import { WorkspaceHeader } from "@/features/proposals/components/workspace/workspace-header";
import { WorkspaceSkeleton } from "@/features/proposals/components/workspace/workspace-skeleton";
import type { ProposalEditorProps } from "@/features/proposals/hooks/use-proposal-editor";
import type { WorkspaceViewState } from "@/features/proposals/lib/workspace-view";
import type { Proposal } from "@/features/proposals/types";

type WorkspaceViewProps = {
  proposals: Proposal[];
  currentProposalId: number | null;
  selected: Proposal | null;
  source: ProposalEditorProps["source"];
  isCreating: boolean;
  showLogout: boolean;
  logoutPending: boolean;
  showLogoutError: boolean;
  emptyTitle: string;
  showCreateError: boolean;
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
  onDeleted: () => void;
  onLogout: () => void;
};

type WorkspaceLayoutProps = {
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

function WorkspaceLayout({
  proposals,
  currentProposalId,
  isCreating,
  showLogout,
  logoutPending,
  showLogoutError,
  onSelect,
  onCreate,
  onLogout,
  children,
}: WorkspaceLayoutProps) {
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
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

function WorkspaceEmptyView({ emptyTitle, showCreateError, ...layout }: WorkspaceViewProps) {
  return (
    <WorkspaceLayout {...layout}>
      <WorkspaceEmpty title={emptyTitle} showCreateError={showCreateError} />
    </WorkspaceLayout>
  );
}

function WorkspaceReady({ selected, source, onDeleted, ...layout }: WorkspaceViewProps) {
  return (
    <WorkspaceLayout {...layout}>
      <WorkspaceContent selected={selected as Proposal} source={source} onDeleted={onDeleted} />
    </WorkspaceLayout>
  );
}

const workspaceViews: ViewMap<WorkspaceViewState, WorkspaceViewProps> = {
  loading: WorkspaceSkeleton,
  empty: WorkspaceEmptyView,
  ready: WorkspaceReady,
};

export { workspaceViews };
