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
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";
import { proposalTitle } from "@/features/proposals/lib/editor/proposal-title";
import type { ProposalSidebarListProps } from "@/features/proposals/types";

export function ProposalSidebarList({
  proposals,
  currentProposalId,
  onSelect,
}: ProposalSidebarListProps) {
  return (
    <SidebarContent className="overflow-hidden">
      <ScrollArea className="min-h-0 flex-1 overscroll-contain">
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
            <div className="px-2 py-3 text-sm text-sidebar-muted-foreground group-data-[collapsible=icon]:hidden">
              <Text as="span">{sidebarCopy.empty}</Text>
            </div>
          )}
        </SidebarGroup>
      </ScrollArea>
    </SidebarContent>
  );
}
