"use client";

import { StateView } from "@/components/state-view";
import { workspaceViews } from "@/features/proposals/components/workspace/workspace-views";
import { useProposalsWorkspace } from "@/features/proposals/hooks/use-proposals-workspace";
import type { ProposalsWorkspaceProps } from "@/features/proposals/types";

export function ProposalsWorkspace({ apiBaseUrl, trial = false }: ProposalsWorkspaceProps) {
  const {
    view,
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

  return (
    <StateView
      state={view}
      views={workspaceViews}
      props={{
        view,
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
      }}
    />
  );
}
