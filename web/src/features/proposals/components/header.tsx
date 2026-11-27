"use client";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Proposal } from "@/features/proposals/types";

type Props = {
  proposal: Proposal;
  expanded: boolean;
  onToggle: () => void;
  onChange: (proposal: Proposal) => void;
};

export function ProposalHeader({ proposal, expanded, onToggle, onChange }: Props) {
  return (
    <>
      <FormField id="proposal-title" label="Título">
        <Input
          id="proposal-title"
          maxLength={255}
          value={proposal.title}
          onChange={(event) => {
            onChange({ ...proposal, title: event.currentTarget.value });
          }}
        />
      </FormField>
      <section className="flex flex-col gap-3 border-b pb-4">
        <Button type="button" variant="outline" aria-expanded={expanded} onClick={onToggle}>
          {expanded ? "Ocultar datos de la propuesta" : "Mostrar datos de la propuesta"}
        </Button>
        {expanded ? (
          <div className="grid gap-4">
            <FormField id="applicant" label="Solicitante">
              <Input
                id="applicant"
                value={proposal.applicant ?? ""}
                onChange={(event) => {
                  onChange({ ...proposal, applicant: event.currentTarget.value || null });
                }}
              />
            </FormField>
            <FormField id="email" label="Correo">
              <Input
                id="email"
                type="email"
                value={proposal.email ?? ""}
                onChange={(event) => {
                  onChange({ ...proposal, email: event.currentTarget.value || null });
                }}
              />
            </FormField>
            <FormField id="description" label="Descripción">
              <Textarea
                id="description"
                aria-label="Descripción"
                value={proposal.description ?? ""}
                onChange={(event) => {
                  onChange({ ...proposal, description: event.currentTarget.value || null });
                }}
              />
            </FormField>
          </div>
        ) : null}
      </section>
    </>
  );
}
