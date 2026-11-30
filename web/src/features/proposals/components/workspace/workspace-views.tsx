"use client";

import { StateView, type ViewMap } from "@/components/state-view";
import { WorkspaceContent } from "@/features/proposals/components/workspace/workspace-content";
import { WorkspaceEmpty } from "@/features/proposals/components/workspace/workspace-empty";
import { WorkspaceLayout } from "@/features/proposals/components/workspace/workspace-layout";
import { WorkspaceSkeleton } from "@/features/proposals/components/workspace/workspace-skeleton";
import type {
  WorkspaceBodyState,
  WorkspaceViewState,
} from "@/features/proposals/lib/workspace/workspace-view";
import type { Proposal, WorkspaceBodyProps, WorkspaceViewProps } from "@/features/proposals/types";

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
  ...p
}: WorkspaceBodyProps) {
  return (
    <WorkspaceLayout {...p}>
      <StateView
        state={view}
        views={workspaceBodyViews}
        props={{ view, ...p, selected, source, emptyTitle, showCreateError, onDeleted }}
      />
    </WorkspaceLayout>
  );
}

export const workspaceViews: ViewMap<WorkspaceViewState, WorkspaceViewProps> = {
  loading: WorkspaceSkeleton,
  empty: WorkspaceShell,
  ready: WorkspaceShell,
};
