"use client";

import { FileTextIcon } from "lucide-react";
import { Text } from "@/components/text";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { messages } from "@/i18n/es";
import { WORKSPACE_SIDEBAR_GROUP_CLASS } from "@/features/proposals/lib/workspace/workspace-layout-classes";
import { proposalTitle } from "@/features/proposals/lib/editor/proposal-title";
import type { ProposalSidebarListProps } from "@/types";

export function ProposalSidebarList({
  proposals,
  currentProposalId,
  onSelect,
}: ProposalSidebarListProps) {
  return (
    <SidebarContent className="overflow-hidden">
      <ScrollArea className="min-h-0 flex-1 overscroll-contain">
        <SidebarGroup className={WORKSPACE_SIDEBAR_GROUP_CLASS}>
          <nav aria-label={messages.proposals.sidebar.listLabel}>
            <SidebarMenu>
              {proposals.map(({ id, title }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton
                    isActive={id === currentProposalId}
                    tooltip={proposalTitle(title)}
                    className="gap-2"
                    onClick={() => {
                      onSelect(id);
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
            <div className="overflow-hidden whitespace-nowrap px-2 py-3 text-sm text-sidebar-muted-foreground transition-[opacity,max-width] duration-200 ease-linear group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0 group-data-[collapsible=icon]:pointer-events-none">
              <Text as="span">{messages.proposals.sidebar.empty}</Text>
            </div>
          )}
        </SidebarGroup>
      </ScrollArea>
    </SidebarContent>
  );
}
