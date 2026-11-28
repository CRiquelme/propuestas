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

type EditableField = "title" | "applicant" | "email" | "description";

function fieldValue(value: string | null): string {
  return value ?? "";
}

export function ProposalHeader({ proposal, expanded, onToggle, onChange }: Props) {
  const { title, applicant, email, description } = proposal;

  function updateField(campo: EditableField) {
    return (value: string) => {
      const nextValue = campo === "title" ? value : value || null;
      onChange({ ...proposal, [campo]: nextValue });
    };
  }

  return (
    <>
      <FormField id="proposal-title" label="Título">
        <Input
          id="proposal-title"
          maxLength={255}
          value={title}
          onChange={(event) => {
            updateField("title")(event.currentTarget.value);
          }}
        />
      </FormField>
      <section className="flex flex-col gap-3 border-b pb-4">
        <Button type="button" variant="outline" aria-expanded={expanded} onClick={onToggle}>
          {expanded ? "Ocultar datos de la propuesta" : "Mostrar datos de la propuesta"}
        </Button>
        {expanded && (
          <div className="grid gap-4">
            <FormField id="applicant" label="Solicitante">
              <Input
                id="applicant"
                value={fieldValue(applicant)}
                onChange={(event) => {
                  updateField("applicant")(event.currentTarget.value);
                }}
              />
            </FormField>
            <FormField id="email" label="Correo">
              <Input
                id="email"
                type="email"
                value={fieldValue(email)}
                onChange={(event) => {
                  updateField("email")(event.currentTarget.value);
                }}
              />
            </FormField>
            <FormField id="description" label="Descripción">
              <Textarea
                id="description"
                aria-label="Descripción"
                value={fieldValue(description)}
                onChange={(event) => {
                  updateField("description")(event.currentTarget.value);
                }}
              />
            </FormField>
          </div>
        )}
      </section>
    </>
  );
}
