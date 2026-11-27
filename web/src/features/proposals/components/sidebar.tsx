"use client";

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
  useSidebar,
} from "@/components/ui/sidebar";
import type { Proposal } from "@/features/proposals/types";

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
  const { state, isMobile, setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="bg-muted/30">
      <SidebarHeader>
        <SidebarTrigger
          aria-label={state === "expanded" ? "Plegar barra lateral" : "Desplegar barra lateral"}
        />
        <span className="px-2 text-sm font-semibold group-data-[collapsible=icon]:hidden">
          Propuestas
        </span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <div className="mb-3 group-data-[collapsible=icon]:hidden">
            <Button
              disabled={isCreating}
              onClick={() => {
                onCreate();
                if (isMobile) setOpenMobile(false);
              }}
            >
              {isCreating ? "Creando…" : "Nueva propuesta"}
            </Button>
          </div>
          <nav aria-label="Lista de propuestas">
            <SidebarMenu>
              {proposals.map((proposal) => (
                <SidebarMenuItem key={proposal.id}>
                  <SidebarMenuButton
                    isActive={proposal.id === currentProposalId}
                    tooltip={proposal.title || "Nueva propuesta"}
                    onClick={() => {
                      onSelect(proposal.id);
                      if (isMobile) setOpenMobile(false);
                    }}
                  >
                    <span>{proposal.title || "Nueva propuesta"}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </nav>
          {proposals.length === 0 ? (
            <p className="px-2 py-3 text-sm text-muted-foreground group-data-[collapsible=icon]:hidden">
              Todavía no hay propuestas.
            </p>
          ) : null}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export function ProposalSidebarMobileTrigger() {
  return <SidebarTrigger aria-label="Abrir propuestas" className="md:hidden" />;
}
