"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ProposalSidebar } from "@/features/proposals/proposal-sidebar";
import { calculateProposalItemsCost, isCompleteProposalItem } from "@/features/proposals/proposal-items";
import { SerializedSaveQueue } from "@/features/proposals/proposal-save-queue";
import type { ApiResponse, Proposal, ProposalItem } from "@/features/proposals/proposal-types";

type ProposalEditorProps = {
  initialProposal: Proposal;
  initialProposals: Proposal[];
  apiBaseUrl: string;
};
type SaveState = "saving" | "saved" | "error";
type QueuedSave = { proposal: Proposal; revision: number };

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(amount);
}

export function ProposalEditor({ initialProposal, initialProposals, apiBaseUrl }: ProposalEditorProps) {
  const router = useRouter();
  const [proposal, setProposal] = useState(initialProposal);
  const proposalRef = useRef(initialProposal);
  const [proposals, setProposals] = useState(initialProposals);
  const [headerExpanded, setHeaderExpanded] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rateDrafts, setRateDrafts] = useState<Record<number, string>>({});
  const rateDraftsRef = useRef<Record<number, string>>({});
  const revision = useRef(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveQueue = useRef<SerializedSaveQueue<QueuedSave> | null>(null);
  const total = calculateProposalItemsCost(proposal.items);

  function sortProposals(values: Proposal[]): Proposal[] {
    return [...values].sort((a, b) => (b.updated_at ?? "").localeCompare(a.updated_at ?? "") || b.id - a.id);
  }

  async function saveProposal(nextProposal: Proposal, currentRevision: number): Promise<void> {
    if (nextProposal.items.some((item) => !Number.isInteger(item.hourly_rate) || item.hourly_rate <= 0)) {
      if (currentRevision === revision.current) {
        setSaveState("error");
        setErrorMessage("El valor hora debe ser un entero positivo antes de guardar.");
      }
      return;
    }
    try {
      const response = await fetch(apiBaseUrl + "/api/proposals/" + String(nextProposal.id), {
        method: "PATCH",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          title: nextProposal.title,
          applicant: nextProposal.applicant,
          email: nextProposal.email,
          description: nextProposal.description,
          items: nextProposal.items.map((item) => ({
            id: item.id,
            work: item.work,
            hours: item.hours,
            hourly_rate: item.hourly_rate,
          })),
        }),
      });
      if (!response.ok) throw new Error("No se pudo guardar la propuesta.");
      const result = (await response.json()) as ApiResponse<Proposal>;
      if (currentRevision === revision.current) {
        setProposal(result.data);
        proposalRef.current = result.data;
        rateDraftsRef.current = {};
        setRateDrafts({});
        setProposals((current) => sortProposals(current.map((entry) => entry.id === result.data.id ? result.data : entry)));
        setSaveState("saved");
        setErrorMessage(null);
      }
    } catch {
      if (currentRevision === revision.current) {
        setSaveState("error");
        setErrorMessage("No se guardaron los cambios. El texto editado sigue aquí; puedes reintentar.");
      }
    }
  }

  function queueSave(nextProposal: Proposal, nextRevision: number): void {
    if (saveQueue.current === null) {
      saveQueue.current = new SerializedSaveQueue(({ proposal: queuedProposal, revision: queuedRevision }) =>
        saveProposal(queuedProposal, queuedRevision),
      );
    }
    void saveQueue.current.enqueue({ proposal: nextProposal, revision: nextRevision });
  }

  function scheduleSave(nextProposal: Proposal): void {
    revision.current += 1;
    const nextRevision = revision.current;
    setProposal(nextProposal);
    proposalRef.current = nextProposal;
    if (Object.values(rateDraftsRef.current).some((value) => !/^[0-9]+$/.test(value) || Number(value) <= 0)) {
      setSaveState("error");
      setErrorMessage("El valor hora debe ser un entero positivo antes de guardar.");
      return;
    }
    setSaveState("saving");
    setErrorMessage(null);
    if (saveTimer.current !== null) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { queueSave(nextProposal, nextRevision); }, 300);
  }

  function updateItem(itemId: number, updates: Partial<ProposalItem>): void {
    scheduleSave({
      ...proposal,
      items: proposal.items.map((item) => item.id === itemId ? { ...item, ...updates } : item),
    });
  }

  function updateHourlyRate(itemId: number, value: string): void {
    const nextDrafts = { ...rateDraftsRef.current, [itemId]: value };
    rateDraftsRef.current = nextDrafts;
    setRateDrafts(nextDrafts);
    if (!/^[0-9]+$/.test(value) || Number(value) <= 0) {
      setSaveState("error");
      setErrorMessage("El valor hora debe ser un entero positivo antes de guardar.");
      return;
    }
    const currentProposal = proposalRef.current;
    scheduleSave({
      ...currentProposal,
      items: currentProposal.items.map((item) => item.id === itemId ? { ...item, hourly_rate: Number(value) } : item),
    });
  }

  async function addItem(): Promise<void> {
    setSaveState("saving");
    setErrorMessage(null);
    try {
      const response = await fetch(apiBaseUrl + "/api/proposals/" + String(proposal.id) + "/items", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ work: null, hours: null, hourly_rate: proposal.hourly_rate }),
      });
      if (!response.ok) throw new Error("No se pudo añadir el ítem.");
      const result = (await response.json()) as ApiResponse<ProposalItem>;
      const latestProposal = proposalRef.current;
      scheduleSave({ ...latestProposal, items: [...latestProposal.items, result.data] });
    } catch {
      setSaveState("error");
      setErrorMessage("No se pudo añadir el ítem. Inténtalo nuevamente.");
    }
  }

  async function removeItem(item: ProposalItem): Promise<void> {
    setSaveState("saving");
    setErrorMessage(null);
    try {
      const response = await fetch(apiBaseUrl + "/api/proposals/" + String(proposal.id) + "/items/" + String(item.id), {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("No se pudo quitar el ítem.");
      const latestProposal = proposalRef.current;
      scheduleSave({ ...latestProposal, items: latestProposal.items.filter((entry) => entry.id !== item.id) });
    } catch {
      setSaveState("error");
      setErrorMessage("No se pudo quitar el ítem. El contenido sigue disponible para reintentar.");
    }
  }

  async function deleteProposal(): Promise<void> {
    try {
      const response = await fetch(apiBaseUrl + "/api/proposals/" + String(proposal.id), {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("No se pudo eliminar la propuesta.");
      router.push("/");
    } catch {
      setErrorMessage("No se pudo eliminar la propuesta. Inténtalo nuevamente.");
      setSaveState("error");
    }
  }

  async function createProposal(): Promise<void> {
    try {
      const response = await fetch(apiBaseUrl + "/api/proposals", {
        method: "POST",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("No se pudo crear la propuesta.");
      const result = (await response.json()) as ApiResponse<Proposal>;
      setProposals((current) => sortProposals([result.data, ...current]));
      router.push("/proposals/" + String(result.data.id));
    } catch {
      setErrorMessage("No se pudo crear la propuesta. Inténtalo nuevamente.");
    }
  }

  function retrySave(): void {
    if (Object.values(rateDraftsRef.current).some((value) => !/^[0-9]+$/.test(value) || Number(value) <= 0)) {
      setErrorMessage("El valor hora debe ser un entero positivo antes de guardar.");
      setSaveState("error");
      return;
    }
    queueSave(proposalRef.current, revision.current);
    setSaveState("saving");
    setErrorMessage(null);
  }

  return (
    <div className="flex min-h-screen">
      <ProposalSidebar proposals={proposals} currentProposalId={proposal.id} onCreate={() => void createProposal()} />
      <main className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-8 px-6 py-12">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted-foreground">Propuesta</p>
          <h1 className="text-3xl font-semibold tracking-tight">{proposal.title || "Nueva propuesta"}</h1>
        </header>

        <section className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="flex flex-col gap-2">
            <Label htmlFor="proposal-title">Título</Label>
            <Input id="proposal-title" value={proposal.title} onChange={(event) => { scheduleSave({ ...proposal, title: event.currentTarget.value }); }} />
          </div>

          <section className="flex flex-col gap-3 border-b pb-4">
            <Button type="button" variant="outline" aria-expanded={headerExpanded} onClick={() => { setHeaderExpanded(!headerExpanded); }}>
              {headerExpanded ? "Ocultar datos de la propuesta" : "Mostrar datos de la propuesta"}
            </Button>
            {headerExpanded ? (
              <div className="grid gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="applicant">Solicitante</Label>
                  <Input id="applicant" value={proposal.applicant ?? ""} onChange={(event) => { scheduleSave({ ...proposal, applicant: event.currentTarget.value || null }); }} />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="email">Correo</Label>
                  <Input id="email" type="email" value={proposal.email ?? ""} onChange={(event) => { scheduleSave({ ...proposal, email: event.currentTarget.value || null }); }} />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="description">Descripción</Label>
                  <textarea id="description" aria-label="Descripción" className="min-h-24 rounded-md border bg-background px-3 py-2 text-sm" value={proposal.description ?? ""} onChange={(event) => { scheduleSave({ ...proposal, description: event.currentTarget.value || null }); }} />
                </div>
              </div>
            ) : null}
          </section>

          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Ítems</h2>
              <Button type="button" variant="outline" onClick={() => void addItem()}>Añadir ítem</Button>
            </div>
            {proposal.items.map((item, index) => (
              <div key={item.id} className="rounded-lg border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-medium">Ítem {index + 1}</h3>
                  <Button type="button" variant="ghost" onClick={() => void removeItem(item)}>Quitar ítem</Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={"item-work-" + String(item.id)}>Trabajo</Label>
                    <Input id={"item-work-" + String(item.id)} value={item.work ?? ""} onChange={(event) => { updateItem(item.id, { work: event.currentTarget.value || null }); }} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={"item-hours-" + String(item.id)}>Horas</Label>
                    <Input id={"item-hours-" + String(item.id)} type="number" min="1" step="1" value={item.hours ?? ""} onChange={(event) => {
                      const value = event.currentTarget.value;
                      const hours = value === "" ? null : Number(value);
                      if (hours === null || Number.isInteger(hours)) updateItem(item.id, { hours });
                    }} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={"item-rate-" + String(item.id)}>Valor hora</Label>
                    <Input id={"item-rate-" + String(item.id)} type="number" min="1" step="1" value={rateDrafts[item.id] ?? String(item.hourly_rate)} onChange={(event) => { updateHourlyRate(item.id, event.currentTarget.value); }} />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t pt-4">
                  <span className="font-medium">Costo</span>
                  <output className="text-lg font-semibold tabular-nums">{formatCurrency(isCompleteProposalItem(item) && item.hours !== null ? item.hours * item.hourly_rate : 0)}</output>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between border-t pt-4">
              <span className="font-medium">Total</span>
              <output className="text-lg font-semibold tabular-nums">{formatCurrency(total)}</output>
            </div>
          </section>

          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm" role="status" aria-live="polite">
                <span aria-hidden="true" className={"size-2 rounded-full " + (saveState === "error" ? "bg-destructive" : saveState === "saving" ? "bg-amber-500" : "bg-emerald-600")} />
                <span>{saveState === "saving" ? "Guardando" : saveState === "error" ? "Error" : "Guardado"}</span>
                {saveState === "error" ? <Button variant="link" size="sm" className="h-auto p-0" onClick={retrySave}>Reintentar</Button> : null}
              </div>
              {errorMessage ? <p role="alert" className="text-sm text-destructive">{errorMessage}</p> : null}
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button type="button" variant="destructive">Eliminar propuesta</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Eliminar esta propuesta?</AlertDialogTitle>
                  <AlertDialogDescription>Se eliminarán también sus ítems. Esta acción no se puede deshacer.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={() => void deleteProposal()}>Eliminar</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>
      </main>
    </div>
  );
}
