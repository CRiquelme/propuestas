"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";

type Params = {
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
};

export function useProposalSidebar({ onSelect, onCreate }: Params) {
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
