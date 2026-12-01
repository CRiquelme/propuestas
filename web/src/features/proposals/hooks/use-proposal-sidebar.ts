"use client";
import type { ProposalSidebarParams } from "@/types";

import { useSidebar } from "@/components/ui/sidebar";
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";

export function useProposalSidebar({ onSelect, onCreate }: ProposalSidebarParams) {
  const { isMobile, setOpenMobile } = useSidebar();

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
    toggleLabel: sidebarCopy.toggle,
    createLabel: sidebarCopy.create,
    handleCreate,
    handleSelect,
  };
}
