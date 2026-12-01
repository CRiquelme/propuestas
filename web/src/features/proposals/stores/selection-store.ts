"use client";
import type { SelectionStore } from "@/types";

import { create } from "zustand";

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
