"use client";

import { LogOutIcon } from "lucide-react";
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { messages } from "@/i18n/es";
import type { ProposalSidebarLogoutProps } from "@/features/proposals/types";

export function ProposalSidebarLogout({ logoutPending, onLogout }: ProposalSidebarLogoutProps) {
  return (
    <SidebarFooter className="px-3 py-3">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={messages.proposals.sidebar.logout}
            disabled={logoutPending}
            onClick={onLogout}
          >
            <LogOutIcon aria-hidden="true" className="size-4 shrink-0" />
            <span>{messages.proposals.sidebar.logout}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
