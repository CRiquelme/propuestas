"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { sidebarCopy } from "@/features/proposals/lib/copy/sidebar";

export function ProposalSidebarMobileTrigger() {
  return <SidebarTrigger aria-label={sidebarCopy.openMobile} className="md:hidden" />;
}
