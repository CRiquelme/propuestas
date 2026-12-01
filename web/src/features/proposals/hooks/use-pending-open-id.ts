"use client";

import { useSyncExternalStore } from "react";
import { consumePendingOpenRequest } from "@/shared/http/pending-open-cookie";
import type { PendingOpenRequest } from "@/types";

let cachedRequest: PendingOpenRequest | null | undefined;

function subscribe(): () => void {
  return () => {};
}

export function usePendingOpenRequest(): PendingOpenRequest | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (cachedRequest === undefined) cachedRequest = consumePendingOpenRequest();
      return cachedRequest;
    },
    () => null,
  );
}
