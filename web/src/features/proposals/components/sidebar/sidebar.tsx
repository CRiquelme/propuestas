"use client";

import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarHeader, SidebarTrigger } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Text } from "@/components/text";
import { ProposalSidebarList } from "@/features/proposals/components/sidebar/sidebar-sections";
import { ProposalSidebarLogout } from "@/features/proposals/components/sidebar/proposal-sidebar-logout";
import { useProposalSidebar } from "@/features/proposals/hooks/use-proposal-sidebar";
import { messages } from "@/i18n/es";
import { WORKSPACE_SIDEBAR_HEADER_CLASS } from "@/features/proposals/lib/workspace/workspace-layout-classes";
import type { ProposalSidebarProps } from "@/types";

export function ProposalSidebar({
  proposals,
  currentProposalId,
  showLogout,
  logoutPending,
  onSelect,
  onCreate,
  onLogout,
  isCreating = false,
}: ProposalSidebarProps) {
  const { toggleLabel, createLabel, handleCreate, handleSelect } = useProposalSidebar({
    onSelect,
    onCreate,
  });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className={WORKSPACE_SIDEBAR_HEADER_CLASS}>
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-1">
          <div className="flex min-h-8 min-w-0 items-center overflow-hidden whitespace-nowrap pl-2 transition-[opacity,max-width,padding] duration-200 ease-linear group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:min-h-0 group-data-[collapsible=icon]:overflow-hidden group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:pl-0 group-data-[collapsible=icon]:opacity-0">
            <Text as="p" variant="section">
              {messages.common.appName}
            </Text>
          </div>
          <div className="flex items-center gap-1 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-1">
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
