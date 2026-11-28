"use client";

import type { ReactNode } from "react";
import { StateView, type ViewMap } from "@/components/state-view";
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
import type {
  WorkspaceBodyState,
  WorkspaceViewState,
} from "@/features/proposals/lib/workspace-view";
import type { Proposal } from "@/features/proposals/types";

type WorkspaceViewProps = {
  view: WorkspaceViewState;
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

type WorkspaceBodyProps = Omit<WorkspaceViewProps, "view"> & { view: WorkspaceBodyState };

type WorkspaceLayoutProps = Omit<
  WorkspaceViewProps,
  "view" | "selected" | "source" | "emptyTitle" | "showCreateError" | "onDeleted"
> & { children: ReactNode };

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

function WorkspaceEmptyBody({ emptyTitle, showCreateError }: WorkspaceBodyProps) {
  return <WorkspaceEmpty title={emptyTitle} showCreateError={showCreateError} />;
}

function WorkspaceReadyBody({ selected, source, onDeleted }: WorkspaceBodyProps) {
  return <WorkspaceContent selected={selected as Proposal} source={source} onDeleted={onDeleted} />;
}

const workspaceBodyViews: ViewMap<WorkspaceBodyState, WorkspaceBodyProps> = {
  empty: WorkspaceEmptyBody,
  ready: WorkspaceReadyBody,
};

function WorkspaceShell({
  view,
  selected,
  source,
  emptyTitle,
  showCreateError,
  onDeleted,
  ...layoutProps
}: WorkspaceBodyProps) {
  return (
    <WorkspaceLayout {...layoutProps}>
      <StateView
        state={view}
        views={workspaceBodyViews}
        props={{
          view,
          ...layoutProps,
          selected,
          source,
          emptyTitle,
          showCreateError,
          onDeleted,
        }}
      />
    </WorkspaceLayout>
  );
}

const workspaceViews: ViewMap<WorkspaceViewState, WorkspaceViewProps> = {
  loading: WorkspaceSkeleton,
  empty: WorkspaceShell,
  ready: WorkspaceShell,
};

export { workspaceViews };
