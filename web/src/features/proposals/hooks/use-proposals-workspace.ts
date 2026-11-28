"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { redirect, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  createHttpDataSource,
  type ProposalDataSource,
} from "@/features/proposals/api/data-source";
import { createTrialDataSource } from "@/features/proposals/api/trial-data-source";
import { usePendingOpenRequest } from "@/features/proposals/hooks/use-pending-open-id";
import { useProposalsQuery } from "@/features/proposals/hooks/use-queries";
import { workspaceCopy } from "@/features/proposals/lib/copy/workspace";
import { loadEditorDraft } from "@/features/proposals/lib/editor-draft";
import {
  lastOpenedKey,
  useLastOpenedId,
  writeLastOpened,
} from "@/features/proposals/lib/last-opened";
import { upsertProposalInList } from "@/features/proposals/lib/proposal-cache";
import { resolveSelectedId } from "@/features/proposals/lib/selection";
import { resolveWorkspaceView } from "@/features/proposals/lib/workspace-view";
import { useSelectionStore } from "@/features/proposals/stores/selection-store";
import type { Proposal } from "@/features/proposals/types";

type Props = { apiBaseUrl: string; trial?: boolean };

export function useProposalsWorkspace({ apiBaseUrl, trial = false }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [source] = useState<ProposalDataSource>(() =>
    trial ? createTrialDataSource() : createHttpDataSource(apiBaseUrl),
  );
  const auth = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => source.currentUser(),
    retry: false,
    staleTime: 60_000,
    enabled: !trial,
  });
  const userId = auth.data?.id;
  const proposalsQuery = useProposalsQuery(source, [], !trial ? auth.isSuccess : true);
  const rememberedId = useLastOpenedId(trial ? undefined : userId);
  const pendingRequest = usePendingOpenRequest();
  const overrideId = useSelectionStore((state) => state.overrideId);
  const selectOverride = useSelectionStore((state) => state.select);
  const clearOverride = useSelectionStore((state) => state.clear);
  const creatingRef = useRef(false);
  const selectedId = resolveSelectedId({ trial, overrideId, pendingRequest, rememberedId });
  const selected =
    selectedId === null
      ? null
      : (proposalsQuery.data.find((proposal) => proposal.id === selectedId) ?? null);
  const authLoading = !trial && auth.isLoading;
  const view = resolveWorkspaceView({ authLoading, hasSelection: selected !== null });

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

  if (!trial && auth.isError) redirect("/login");
  if (selected !== null) loadEditorDraft(selected, source);

  function create(): void {
    if (creatingRef.current) return;
    creatingRef.current = true;
    createMutation.mutate();
  }

  function select(proposalId: number): void {
    const proposal = proposalsQuery.data.find((entry) => entry.id === proposalId);
    if (proposal !== undefined) loadEditorDraft(proposal, source);
    remember(proposalId);
    selectOverride(proposalId);
  }

  function forget(): void {
    remember(null);
    clearOverride();
  }

  return {
    source,
    view,
    proposals: proposalsQuery.data,
    currentProposalId: selected?.id ?? null,
    selected,
    emptyTitle:
      proposalsQuery.data.length > 0
        ? workspaceCopy.emptyTitleSelect
        : workspaceCopy.emptyTitleCreate,
    showCreateError: createMutation.isError && selected === null,
    showLogout: !trial,
    showLogoutError: !trial && logoutMutation.isError,
    isCreating: createMutation.isPending,
    logoutPending: logoutMutation.isPending,
    onSelect: select,
    onCreate: create,
    onDeleted: forget,
    onLogout: () => {
      logoutMutation.mutate();
    },
  };
}
