"use client";

import { StateView } from "@/components/state-view";
import { ProposalEditor } from "@/features/proposals/components/editor/editor";
import { WorkspaceEmpty } from "@/features/proposals/components/workspace/workspace-empty";
import { WorkspaceLayout } from "@/features/proposals/components/workspace/workspace-layout";
import { WorkspaceSkeleton } from "@/features/proposals/components/workspace/workspace-skeleton";
import type {
  Proposal,
  ViewMap,
  WorkspaceBodyProps,
  WorkspaceBodyState,
  WorkspaceViewProps,
  WorkspaceViewState,
} from "@/types";

function WorkspaceEmptyBody({ emptyTitle, showCreateError }: WorkspaceBodyProps) {
  return <WorkspaceEmpty title={emptyTitle} showCreateError={showCreateError} />;
}
function WorkspaceReadyBody({ selected, source, onDeleted }: WorkspaceBodyProps) {
  return (
    <ProposalEditor
      key={(selected as Proposal).id}
      initialProposal={selected as Proposal}
      source={source}
      onDeleted={onDeleted}
    />
  );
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
