"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";
import { commonCopy } from "@/lib/copy";

type Params = {
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
  isCreating?: boolean;
};

export function useProposalSidebar({ onSelect, onCreate, isCreating = false }: Params) {
  const { state, isMobile, setOpenMobile } = useSidebar();

  function closeOnMobile(): void {
    if (isMobile) setOpenMobile(false);
  }

  function handleCreate(): void {
    onCreate();
    closeOnMobile();
  }

  function handleSelect(proposalId: number): void {
    onSelect(proposalId);
    closeOnMobile();
  }

  return {
    state,
    toggleLabel: sidebarCopy.toggle[state],
    createLabel: isCreating ? sidebarCopy.creating : commonCopy.newProposal,
    handleCreate,
    handleSelect,
  };
}
