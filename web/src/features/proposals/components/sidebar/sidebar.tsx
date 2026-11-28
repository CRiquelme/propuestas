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

  function closeOnMobile(): void {
    if (isMobile) setOpenMobile(false);
  }

  function handleCreate(): void {
    onCreate();
    closeOnMobile();
  }

  function handleSelect(proposalId: number): void {
    onSelect(proposalId);
    closeOnMobile();
  }

  return (
    <Sidebar collapsible="icon" className="bg-muted/30">
      <SidebarHeader>
        <SidebarTrigger
          aria-label={state === "expanded" ? "Plegar barra lateral" : "Desplegar barra lateral"}
        />
        <div className="px-2 group-data-[collapsible=icon]:hidden">
          <Text variant="strong">Propuestas</Text>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <div className="mb-3 group-data-[collapsible=icon]:hidden">
            <Button disabled={isCreating} onClick={handleCreate}>
              {isCreating ? "Creando…" : "Nueva propuesta"}
            </Button>
          </div>
          <nav aria-label="Lista de propuestas">
            <SidebarMenu>
              {proposals.map(({ id, title }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton
                    isActive={id === currentProposalId}
                    tooltip={title || "Nueva propuesta"}
                    onClick={() => {
                      handleSelect(id);
                    }}
                  >
                    <Text as="span">{title || "Nueva propuesta"}</Text>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </nav>
          {proposals.length === 0 && (
            <div className="px-2 py-3 group-data-[collapsible=icon]:hidden">
              <Text variant="muted">Todavía no hay propuestas.</Text>
            </div>
          )}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export function ProposalSidebarMobileTrigger() {
  return <SidebarTrigger aria-label="Abrir propuestas" className="md:hidden" />;
}
