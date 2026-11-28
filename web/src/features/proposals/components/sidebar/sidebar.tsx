"use client";

import { FileTextIcon, PlusIcon } from "lucide-react";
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
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <Text variant="strong">{commonCopy.appName}</Text>
          </div>
          <SidebarTrigger aria-label={toggleLabel} />
        </div>
        <div className="group-data-[collapsible=icon]:hidden">
          <Button disabled={isCreating} onClick={handleCreate}>
            <PlusIcon aria-hidden="true" className="size-4" />
            {createLabel}
          </Button>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-3 py-2">
          <nav aria-label={sidebarCopy.listLabel}>
            <SidebarMenu>
              {proposals.map(({ id, title }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton
                    isActive={id === currentProposalId}
                    tooltip={proposalTitle(title)}
                    className="gap-2"
                    onClick={() => {
                      handleSelect(id);
                    }}
                  >
                    <FileTextIcon aria-hidden="true" className="size-4 shrink-0" />
                    <Text as="span" variant="body">
                      {proposalTitle(title)}
                    </Text>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </nav>
          {proposals.length === 0 && (
            <div className="px-2 py-3 text-sm text-sidebar-muted-foreground group-data-[collapsible=icon]:hidden">
              <Text as="span">{sidebarCopy.empty}</Text>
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
