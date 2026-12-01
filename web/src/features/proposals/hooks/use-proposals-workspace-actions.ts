"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import type { ProposalDataSource } from "@/features/proposals/api/data-source";
import { messages } from "@/i18n/es";
import { loadEditorDraft } from "@/features/proposals/lib/editor/editor-draft";
import { lastOpenedKey, writeLastOpened } from "@/features/proposals/lib/session/last-opened";
import { upsertProposalInList } from "@/features/proposals/lib/data/proposal-cache";
import { resolveWorkspaceView } from "@/features/proposals/lib/workspace/workspace-view";
import type { Proposal } from "@/features/proposals/types";

type ActionDeps = {
  source: ProposalDataSource;
  trial: boolean;
  userId: number | undefined;
  proposals: Proposal[];
  selected: Proposal | null;
  authLoading: boolean;
  clearOverride: () => void;
  selectOverride: (proposalId: number) => void;
};

export function useWorkspaceActions(deps: ActionDeps) {
  const { source, trial, userId, proposals, selected, authLoading, clearOverride, selectOverride } =
    deps;
  const queryClient = useQueryClient();
  const router = useRouter();
  const creatingRef = useRef(false);

  function remember(proposalId: number | null): void {
    if (!trial && userId !== undefined)
      writeLastOpened(window.localStorage, lastOpenedKey(userId), proposalId);
  }

  const createMutation = useMutation({
    mutationFn: () => source.create(),
    onSuccess: (created) => {
      creatingRef.current = false;
      queryClient.setQueryData<Proposal[]>(source.keys.list(), (current) =>
        upsertProposalInList(current, created),
      );
      remember(created.id);
      loadEditorDraft(created, source);
      selectOverride(created.id);
    },
    onError: () => {
      creatingRef.current = false;
    },
  });
  const logoutMutation = useMutation({
    mutationFn: () => source.logout(),
    onSuccess: () => {
      queryClient.clear();
      clearOverride();
      router.replace("/login");
      router.refresh();
    },
  });

  function create(): void {
    if (creatingRef.current) return;
    creatingRef.current = true;
    createMutation.mutate();
  }

  function select(proposalId: number): void {
    const proposal = proposals.find((entry) => entry.id === proposalId);
    if (proposal !== undefined) loadEditorDraft(proposal, source);
    remember(proposalId);
    selectOverride(proposalId);
  }

  return {
    view: resolveWorkspaceView({ authLoading, hasSelection: selected !== null }),
    emptyTitle:
      proposals.length > 0
        ? messages.proposals.workspace.emptyTitleSelect
        : messages.proposals.workspace.emptyTitleCreate,
    showCreateError: createMutation.isError && selected === null,
    showLogout: !trial,
    showLogoutError: !trial && logoutMutation.isError,
    isCreating: createMutation.isPending,
    logoutPending: logoutMutation.isPending,
    onSelect: select,
    onCreate: create,
    onDeleted: () => {
      remember(null);
      clearOverride();
    },
    onLogout: () => {
      logoutMutation.mutate();
    },
  };
}
