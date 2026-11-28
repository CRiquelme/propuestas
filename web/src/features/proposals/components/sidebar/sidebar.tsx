"use client";

import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useProposalSidebar } from "@/features/proposals/hooks/use-proposal-sidebar";
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";
import { proposalTitle } from "@/features/proposals/lib/proposal-title";
import type { Proposal } from "@/features/proposals/types";
import { commonCopy } from "@/lib/copy";

type ProposalSidebarProps = {
  proposals: Proposal[];
  currentProposalId: number | null;
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
  isCreating?: boolean;
};

export function ProposalSidebar({
  proposals,
  currentProposalId,
  onSelect,
  onCreate,
  isCreating = false,
}: ProposalSidebarProps) {
  const { toggleLabel, createLabel, handleCreate, handleSelect } = useProposalSidebar({
    onSelect,
    onCreate,
    isCreating,
  });

  return (
    <Sidebar collapsible="icon" className="bg-muted/30">
      <SidebarHeader>
        <SidebarTrigger aria-label={toggleLabel} />
        <div className="px-2 group-data-[collapsible=icon]:hidden">
          <Text variant="strong">{commonCopy.appName}</Text>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <div className="mb-3 group-data-[collapsible=icon]:hidden">
            <Button disabled={isCreating} onClick={handleCreate}>
              {createLabel}
            </Button>
          </div>
          <nav aria-label={sidebarCopy.listLabel}>
            <SidebarMenu>
              {proposals.map(({ id, title }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton
                    isActive={id === currentProposalId}
                    tooltip={proposalTitle(title)}
                    onClick={() => {
                      handleSelect(id);
                    }}
                  >
                    <Text as="span">{proposalTitle(title)}</Text>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </nav>
          {proposals.length === 0 && (
            <div className="px-2 py-3 group-data-[collapsible=icon]:hidden">
              <Text variant="muted">{sidebarCopy.empty}</Text>
            </div>
          )}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export function ProposalSidebarMobileTrigger() {
  return <SidebarTrigger aria-label={sidebarCopy.openMobile} className="md:hidden" />;
}
