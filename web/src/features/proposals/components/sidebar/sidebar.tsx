"use client";

import { PlusIcon } from "lucide-react";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarHeader, SidebarTrigger } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ProposalSidebarList,
  ProposalSidebarLogout,
} from "@/features/proposals/components/sidebar/sidebar-sections";
import { useProposalSidebar } from "@/features/proposals/hooks/use-proposal-sidebar";
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";
import type { Proposal } from "@/features/proposals/types";
import { commonCopy } from "@/lib/copy";

type Props = {
  proposals: Proposal[];
  currentProposalId: number | null;
  showLogout: boolean;
  logoutPending: boolean;
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
  onLogout: () => void;
  isCreating?: boolean;
};

export function ProposalSidebar({
  proposals,
  currentProposalId,
  showLogout,
  logoutPending,
  onSelect,
  onCreate,
  onLogout,
  isCreating = false,
}: Props) {
  const { toggleLabel, createLabel, handleCreate, handleSelect } = useProposalSidebar({
    onSelect,
    onCreate,
  });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 px-3 py-4 md:px-4 md:pt-10 md:pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-h-8 min-w-0 items-center pl-2 group-data-[collapsible=icon]:hidden">
            <ProposalSidebarTitle />
          </div>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <SidebarTrigger aria-label={toggleLabel} className="shrink-0" />
              </TooltipTrigger>
              <TooltipContent side="right">{toggleLabel}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={createLabel}
                  disabled={isCreating}
                  onClick={handleCreate}
                >
                  <PlusIcon aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">{createLabel}</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </SidebarHeader>
      <ProposalSidebarList
        proposals={proposals}
        currentProposalId={currentProposalId}
        onSelect={handleSelect}
      />
      {showLogout && <ProposalSidebarLogout logoutPending={logoutPending} onLogout={onLogout} />}
    </Sidebar>
  );
}

export function ProposalSidebarTitle() {
  return (
    <Text as="p" variant="section">
      {commonCopy.appName}
    </Text>
  );
}

export function ProposalSidebarMobileTrigger() {
  return <SidebarTrigger aria-label={sidebarCopy.openMobile} className="md:hidden" />;
}
