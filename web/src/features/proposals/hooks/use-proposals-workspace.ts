"use client";

import { useQuery } from "@tanstack/react-query";
import { redirect } from "next/navigation";
import { useState } from "react";
import {
  createHttpDataSource,
  type ProposalDataSource,
} from "@/features/proposals/api/data-source";
import { createTrialDataSource } from "@/features/proposals/api/trial-data-source";
import { usePendingOpenRequest } from "@/features/proposals/hooks/use-pending-open-id";
import { useProposalsQuery } from "@/features/proposals/hooks/use-queries";
import { useWorkspaceActions } from "@/features/proposals/hooks/use-proposals-workspace-actions";
import { loadEditorDraft } from "@/features/proposals/lib/editor/editor-draft";
import { useLastOpenedId } from "@/features/proposals/lib/session/last-opened";
import { resolveSelectedId } from "@/features/proposals/lib/session/selection";
import { useSelectionStore } from "@/features/proposals/stores/selection-store";
import type { Proposal } from "@/features/proposals/types";

type Props = { apiBaseUrl: string; trial?: boolean };

function useWorkspaceSource(apiBaseUrl: string, trial: boolean): ProposalDataSource {
  const [source] = useState<ProposalDataSource>(() =>
    trial ? createTrialDataSource() : createHttpDataSource(apiBaseUrl),
  );
  return source;
}

function findSelected(proposals: Proposal[], selectedId: number | null): Proposal | null {
  return selectedId === null ? null : (proposals.find((item) => item.id === selectedId) ?? null);
}

export function useProposalsWorkspace({ apiBaseUrl, trial }: Props) {
  const isTrial = trial === true;
  const source = useWorkspaceSource(apiBaseUrl, isTrial);
  const auth = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => source.currentUser(),
    retry: false,
    staleTime: 60_000,
    enabled: !isTrial,
  });
  const userId = auth.data?.id;
  const proposalsQuery = useProposalsQuery(source, [], !isTrial ? auth.isSuccess : true);
  const rememberedId = useLastOpenedId(isTrial ? undefined : userId);
  const pendingRequest = usePendingOpenRequest();
  const overrideId = useSelectionStore((current) => current.overrideId);
  const selectOverride = useSelectionStore((current) => current.select);
  const clearOverride = useSelectionStore((current) => current.clear);
  const selectedId = resolveSelectedId({
    trial: isTrial,
    overrideId,
    pendingRequest,
    rememberedId,
  });
  const selected = findSelected(proposalsQuery.data, selectedId);
  const actions = useWorkspaceActions({
    source,
    trial: isTrial,
    userId,
    proposals: proposalsQuery.data,
    selected,
    authLoading: !isTrial && auth.isLoading,
    clearOverride,
    selectOverride,
  });

  if (!isTrial && auth.isError) redirect("/login");
  if (selected !== null) loadEditorDraft(selected, source);

  return {
    source,
    proposals: proposalsQuery.data,
    currentProposalId: selected?.id ?? null,
    selected,
    ...actions,
  };
}
