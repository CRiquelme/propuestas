"use client";

import { FileTextIcon, LogOutIcon } from "lucide-react";
import { Text } from "@/components/text";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";
import { proposalTitle } from "@/features/proposals/lib/proposal-title";
import type { Proposal } from "@/features/proposals/types";

type ListProps = {
  proposals: Proposal[];
  currentProposalId: number | null;
  onSelect: (proposalId: number) => void;
};

export function ProposalSidebarList({ proposals, currentProposalId, onSelect }: ListProps) {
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

type FooterProps = { logoutPending: boolean; onLogout: () => void };

export function ProposalSidebarLogout({ logoutPending, onLogout }: FooterProps) {
  return (
    <SidebarFooter className="px-3 py-3">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={sidebarCopy.logout}
            disabled={logoutPending}
            onClick={onLogout}
          >
            <LogOutIcon aria-hidden="true" className="size-4 shrink-0" />
            <span>{sidebarCopy.logout}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
