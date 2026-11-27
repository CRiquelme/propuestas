import { useCallback, useSyncExternalStore } from "react";

const CHANGE_EVENT = "propuestas:last-opened-change";
const KEY_PREFIX = "propuestas:last-opened:";

export function lastOpenedKey(userId: number): string {
  return KEY_PREFIX + String(userId);
}

export function readLastOpened(storage: Pick<Storage, "getItem">, key: string): number | null {
  const raw = storage.getItem(key);
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function writeLastOpened(
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">,
  key: string,
  proposalId: number | null,
): void {
  if (proposalId === null) storage.removeItem(key);
  else storage.setItem(key, String(proposalId));
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useLastOpenedId(userId: number | undefined): number | null {
  const key = userId === undefined ? null : lastOpenedKey(userId);
  const subscribe = useCallback((listener: () => void): (() => void) => {
    window.addEventListener(CHANGE_EVENT, listener);
    window.addEventListener("storage", listener);
    return () => {
      window.removeEventListener(CHANGE_EVENT, listener);
      window.removeEventListener("storage", listener);
    };
  }, []);
  const getSnapshot = useCallback(
    (): number | null => (key === null ? null : readLastOpened(window.localStorage, key)),
    [key],
  );
  const getServerSnapshot = useCallback((): null => null, []);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
