"use client";
import type { ProposalSidebarParams } from "@/types";

import { useSidebar } from "@/components/ui/sidebar";
import { messages } from "@/i18n/es";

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
    toggleLabel: messages.proposals.sidebar.toggle,
    createLabel: messages.proposals.sidebar.create,
    handleCreate,
    handleSelect,
  };
}
