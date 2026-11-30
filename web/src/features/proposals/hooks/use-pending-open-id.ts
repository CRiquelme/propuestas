"use client";

import { useSyncExternalStore } from "react";
import {
  consumePendingOpenRequest,
  type PendingOpenRequest,
} from "@/shared/http/pending-open-cookie";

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
