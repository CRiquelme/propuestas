"use client";

import { useRef, useState } from "react";
import { updateProposal } from "@/features/proposals/api";
import { SerializedSaveQueue } from "@/features/proposals/proposal-save-queue";
import type { Proposal, ProposalItem } from "@/features/proposals/proposal-types";
import type { SaveState } from "@/features/proposals/save-status";

export function useProposalAutosave(initialProposal: Proposal, apiBaseUrl: string, onSaved: (proposal: Proposal) => void) {
  const [proposal, setProposal] = useState(initialProposal);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rateDrafts, setRateDrafts] = useState<Record<number, string>>({});
  const proposalRef = useRef(initialProposal);
  const rateDraftsRef = useRef<Record<number, string>>({});
  const revision = useRef(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<SerializedSaveQueue<{ proposal: Proposal; revision: number }> | null>(null);

  function enqueue(nextProposal: Proposal, currentRevision: number): void {
    if (queue.current === null) queue.current = new SerializedSaveQueue(async (entry) => {
      const saved = await updateProposal(apiBaseUrl, entry.proposal);
      if (entry.revision === revision.current) {
        rateDraftsRef.current = {};
        setRateDrafts({});
        onSaved(saved);
        setSaveState("saved");
        setErrorMessage(null);
      }
    });
    void queue.current.enqueue({ proposal: nextProposal, revision: currentRevision }).catch(() => {
      if (currentRevision === revision.current) {
        setSaveState("error");
        setErrorMessage("No se guardaron los cambios. El texto editado sigue aquí; puedes reintentar.");
      }
    });
  }

  function scheduleSave(next: Proposal): void {
    revision.current += 1;
    const currentRevision = revision.current;
    proposalRef.current = next;
    setProposal(next);
    if (Object.values(rateDraftsRef.current).some((value) => !/^[0-9]+$/.test(value) || Number(value) <= 0)) {
      setSaveState("error");
      setErrorMessage("El valor hora debe ser un entero positivo antes de guardar.");
      return;
    }
    setSaveState("saving");
    setErrorMessage(null);
    if (saveTimer.current !== null) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { enqueue(next, currentRevision); }, 300);
  }

  function updateItem(itemId: number, updates: Partial<ProposalItem>): void {
    scheduleSave({ ...proposalRef.current, items: proposalRef.current.items.map((item) => item.id === itemId ? { ...item, ...updates } : item) });
  }

  function updateHourlyRate(itemId: number, value: string): void {
    const drafts = { ...rateDraftsRef.current, [itemId]: value };
    rateDraftsRef.current = drafts;
    setRateDrafts(drafts);
    if (!/^[0-9]+$/.test(value) || Number(value) <= 0) {
      revision.current += 1;
      if (saveTimer.current !== null) clearTimeout(saveTimer.current);
      setSaveState("error");
      setErrorMessage("El valor hora debe ser un entero positivo antes de guardar.");
      return;
    }
    const current = proposalRef.current;
    scheduleSave({ ...current, items: current.items.map((item) => item.id === itemId ? { ...item, hourly_rate: Number(value) } : item) });
  }

  function retrySave(): void {
    if (Object.values(rateDraftsRef.current).some((value) => !/^[0-9]+$/.test(value) || Number(value) <= 0)) {
      setErrorMessage("El valor hora debe ser un entero positivo antes de guardar."); setSaveState("error"); return;
    }
    enqueue(proposalRef.current, revision.current); setSaveState("saving"); setErrorMessage(null);
  }

  return { proposal, getCurrentProposal: () => proposalRef.current, setProposal: scheduleSave, saveState, errorMessage, setErrorMessage, setSaveState, rateDrafts, updateItem, updateHourlyRate, retrySave };
}
