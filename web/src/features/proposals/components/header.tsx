"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Proposal } from "@/features/proposals/types";

type Props = { proposal: Proposal; expanded: boolean; onToggle: () => void; onChange: (proposal: Proposal) => void };

export function ProposalHeader({ proposal, expanded, onToggle, onChange }: Props) {
  return <>
    <div className="flex flex-col gap-2">
      <Label htmlFor="proposal-title">Título</Label>
      <Input id="proposal-title" maxLength={255} value={proposal.title} onChange={(event) => { onChange({ ...proposal, title: event.currentTarget.value }); }} />
    </div>
    <section className="flex flex-col gap-3 border-b pb-4">
      <Button type="button" variant="outline" aria-expanded={expanded} onClick={onToggle}>
        {expanded ? "Ocultar datos de la propuesta" : "Mostrar datos de la propuesta"}
      </Button>
      {expanded ? <div className="grid gap-4">
        <div className="flex flex-col gap-2"><Label htmlFor="applicant">Solicitante</Label><Input id="applicant" value={proposal.applicant ?? ""} onChange={(event) => { onChange({ ...proposal, applicant: event.currentTarget.value || null }); }} /></div>
        <div className="flex flex-col gap-2"><Label htmlFor="email">Correo</Label><Input id="email" type="email" value={proposal.email ?? ""} onChange={(event) => { onChange({ ...proposal, email: event.currentTarget.value || null }); }} /></div>
        <div className="flex flex-col gap-2"><Label htmlFor="description">Descripción</Label><textarea id="description" aria-label="Descripción" className="min-h-24 rounded-md border bg-background px-3 py-2 text-sm" value={proposal.description ?? ""} onChange={(event) => { onChange({ ...proposal, description: event.currentTarget.value || null }); }} /></div>
      </div> : null}
    </section>
  </>;
}
