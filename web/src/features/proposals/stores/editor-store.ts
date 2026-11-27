"use client";

import { create } from "zustand";
import type { Proposal, ProposalItem, SaveState } from "@/features/proposals/types";

type EditorStore = {
  proposal: Proposal;
  rateDrafts: Record<number, string>;
  revision: number;
  saveState: SaveState;
  errorMessage: string | null;
  loadedKey: string | null;
  load: (proposal: Proposal, loadedKey?: string) => void;
  edit: (next: Proposal) => void;
  updateItem: (itemId: number, updates: Partial<ProposalItem>) => void;
  setRateDraft: (itemId: number, value: string) => void;
  markSaving: () => void;
  markSaved: (saved: Proposal, savedRevision: number) => void;
  markError: (message: string, failedRevision?: number) => void;
};

const emptyProposal: Proposal = {
  id: -1,
  title: "",
  applicant: null,
  email: null,
  description: null,
  hourly_rate: 0,
  document_type: "invoice",
  amount_basis: "net",
  tax_year: 0,
  vat_basis_points: 0,
  withholding_basis_points: 0,
  totals: { net: 0, vat: 0, total: 0 },
  updated_at: null,
  items: [],
};

function reset(proposal: Proposal, loadedKey: string | null) {
  return {
    proposal,
    rateDrafts: {},
    revision: 0,
    saveState: "saved" as const,
    errorMessage: null,
    loadedKey,
  };
}

export const useEditorStore = create<EditorStore>()((set, get) => ({
  ...reset(emptyProposal, null),
  load: (proposal, loadedKey) => {
    set(reset(proposal, loadedKey ?? null));
  },
  edit: (next) => {
    set((state) => ({ proposal: next, revision: state.revision + 1 }));
  },
  updateItem: (itemId, updates) => {
    const current = get().proposal;
    get().edit({
      ...current,
      items: current.items.map((item) => (item.id === itemId ? { ...item, ...updates } : item)),
    });
  },
  setRateDraft: (itemId, value) => {
    set((state) => ({ rateDrafts: { ...state.rateDrafts, [itemId]: value } }));
  },
  markSaving: () => {
    set({ saveState: "saving", errorMessage: null });
  },
  markSaved: (saved, savedRevision) => {
    set((state) => {
      if (state.revision !== savedRevision) return {};
      return { proposal: saved, rateDrafts: {}, saveState: "saved", errorMessage: null };
    });
  },
  markError: (message, failedRevision) => {
    set((state) => {
      if (failedRevision !== undefined && state.revision !== failedRevision) return {};
      return { saveState: "error", errorMessage: message };
    });
  },
}));
