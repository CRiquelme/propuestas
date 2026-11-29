"use client";

import { LogOutIcon } from "lucide-react";
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";
import type { ProposalSidebarLogoutProps } from "@/features/proposals/types";

export function ProposalSidebarLogout({ logoutPending, onLogout }: ProposalSidebarLogoutProps) {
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
