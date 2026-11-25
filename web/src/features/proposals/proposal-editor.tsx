"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SerializedSaveQueue } from "@/features/proposals/proposal-save-queue";
import type { ApiResponse, Proposal, ProposalItem } from "@/features/proposals/proposal-types";

type ProposalEditorProps = {
  initialProposal: Proposal;
  apiBaseUrl: string;
};

type SaveState = "saving" | "saved" | "error";

type QueuedSave = {
  proposal: Proposal;
  revision: number;
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ProposalEditor({ initialProposal, apiBaseUrl }: ProposalEditorProps) {
  const [proposal, setProposal] = useState(initialProposal);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const revision = useRef(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveQueue = useRef<SerializedSaveQueue<QueuedSave> | null>(null);
  const item = proposal.items[0];
  const cost = item?.hours === null || item?.hours === undefined ? 0 : item.hours * item.hourly_rate;

  async function saveProposal(nextProposal: Proposal, currentRevision: number): Promise<void> {
    const nextItem = nextProposal.items[0];

    if (!nextItem) {
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/proposals/${String(nextProposal.id)}`, {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: nextProposal.title,
          item: {
            work: nextItem.work,
            hours: nextItem.hours,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Proposal update failed.");
      }

      const result = (await response.json()) as ApiResponse<Proposal>;

      if (currentRevision === revision.current) {
        setProposal(result.data);
        setSaveState("saved");
      }
    } catch {
      if (currentRevision === revision.current) {
        setSaveState("error");
      }
    }
  }

  function enqueueSave(queuedSave: QueuedSave): void {
    if (saveQueue.current === null) {
      saveQueue.current = new SerializedSaveQueue(({ proposal: queuedProposal, revision: queuedRevision }) =>
        saveProposal(queuedProposal, queuedRevision),
      );
    }

    void saveQueue.current.enqueue(queuedSave);
  }

  function updateProposal(nextTitle: string, nextItem: ProposalItem): void {
    const nextProposal = { ...proposal, title: nextTitle, items: [nextItem] };
    revision.current += 1;
    const currentRevision = revision.current;

    setProposal(nextProposal);
    setSaveState("saving");

    if (saveTimer.current !== null) {
      clearTimeout(saveTimer.current);
    }

    saveTimer.current = setTimeout(() => {
      enqueueSave({ proposal: nextProposal, revision: currentRevision });
    }, 300);
  }

  function updateItem(updates: Partial<ProposalItem>): void {
    if (!item) {
      return;
    }

    updateProposal(proposal.title, { ...item, ...updates });
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">Propuesta</p>
        <h1 className="text-3xl font-semibold tracking-tight">{proposal.title || "Nueva propuesta"}</h1>
      </header>

      <section className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
        <div className="flex flex-col gap-2">
          <Label htmlFor="proposal-title">Título</Label>
          <Input
            id="proposal-title"
            value={proposal.title}
            onChange={(event) => {
              if (item) {
                updateProposal(event.currentTarget.value, item);
              }
            }}
          />
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Ítem</h2>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem_12rem]">
            <div className="flex flex-col gap-2">
              <Label htmlFor="item-work">Trabajo</Label>
              <Input
                id="item-work"
                value={item?.work ?? ""}
                onChange={(event) => {
                  updateItem({ work: event.currentTarget.value || null });
                }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="item-hours">Horas</Label>
              <Input
                id="item-hours"
                type="number"
                min="0"
                step="1"
                value={item?.hours ?? ""}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  const hours = value === "" ? null : Number(value);

                  if (hours === null || Number.isInteger(hours)) {
                    updateItem({ hours });
                  }
                }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="hourly-rate">Valor hora</Label>
              <Input id="hourly-rate" readOnly value={formatCurrency(item?.hourly_rate ?? proposal.hourly_rate)} />
            </div>
          </div>
          <div className="flex items-center justify-between border-t pt-4">
            <span className="font-medium">Costo</span>
            <output className="text-lg font-semibold tabular-nums">{formatCurrency(cost)}</output>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm" role="status" aria-live="polite">
          <span
            aria-hidden="true"
            className={`size-2 rounded-full ${saveState === "error" ? "bg-destructive" : saveState === "saving" ? "bg-amber-500" : "bg-emerald-600"}`}
          />
          <span>{saveState === "saving" ? "Guardando…" : saveState === "error" ? "Error al guardar" : "Guardado"}</span>
          {saveState === "error" ? (
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0"
              onClick={() => {
                if (item) {
                  updateProposal(proposal.title, item);
                }
              }}
            >
              Reintentar
            </Button>
          ) : null}
        </div>
      </section>
    </main>
  );
}