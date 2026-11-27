"use client";

import { create } from "zustand";

type SelectionStore = {
  overrideId: number | null | undefined;
  select: (id: number) => void;
  clear: () => void;
  reset: () => void;
};

export const useSelectionStore = create<SelectionStore>()((set) => ({
  overrideId: undefined,
  select: (id) => {
    set({ overrideId: id });
  },
  clear: () => {
    set({ overrideId: null });
  },
  reset: () => {
    set({ overrideId: undefined });
  },
}));
