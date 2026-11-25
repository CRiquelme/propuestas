"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Proposal } from "@/features/proposals/proposal-types";
type ProposalSidebarProps = {
  proposals: Proposal[];
  currentProposalId?: number;
  onCreate: () => void;
  isCreating?: boolean;
};
export function ProposalSidebar({ proposals, currentProposalId, onCreate, isCreating = false }: ProposalSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside data-slot="sidebar" data-state={collapsed ? "collapsed" : "expanded"} className={"min-h-screen shrink-0 border-r bg-muted/30 p-4 transition-[width] " + (collapsed ? "w-16" : "w-72")}>
      <div className="flex flex-col gap-4">
        <Button variant="ghost" className="justify-start" aria-label={collapsed ? "Desplegar barra lateral" : "Plegar barra lateral"} onClick={() => { setCollapsed(!collapsed); }}>
          {collapsed ? "›" : "‹  Propuestas"}
        </Button>
        {!collapsed ? (
          <>
            <Button disabled={isCreating} onClick={onCreate}>{isCreating ? "Creando…" : "Nueva propuesta"}</Button>
            <nav aria-label="Lista de propuestas" className="flex flex-col gap-1">
              {proposals.map((proposal) => (
                <Button key={proposal.id} variant={proposal.id === currentProposalId ? "secondary" : "ghost"} className="justify-start truncate" asChild>
                  <Link href={"/proposals/" + String(proposal.id)}>{proposal.title || "Nueva propuesta"}</Link>
                </Button>
              ))}
              {proposals.length === 0 ? <p className="px-2 py-3 text-sm text-muted-foreground">Todavía no hay propuestas.</p> : null}
            </nav>
          </>
        ) : null}
      </div>
    </aside>
  );
}