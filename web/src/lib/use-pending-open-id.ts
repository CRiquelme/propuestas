"use client";

import { useSyncExternalStore } from "react";
import { consumePendingOpenId } from "@/lib/pending-open-cookie";

let cachedPendingOpenId: number | null | undefined;

function subscribe(): () => void {
  return () => {};
}

export function usePendingOpenId(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (cachedPendingOpenId === undefined) cachedPendingOpenId = consumePendingOpenId();
      return cachedPendingOpenId;
    },
    () => null,
  );
}
