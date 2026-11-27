export const PENDING_OPEN_COOKIE = "propuestas_open_request";
export const PENDING_OPEN_INVALID = "invalid";

export type PendingOpenRequest = { kind: "id"; id: number } | { kind: "invalid" };

export function parsePendingOpenRequest(cookieHeader: string): PendingOpenRequest | null {
  const entry = cookieHeader
    .split("; ")
    .find((cookie) => cookie.startsWith(PENDING_OPEN_COOKIE + "="));
  const raw = entry?.slice(PENDING_OPEN_COOKIE.length + 1);
  if (raw === undefined) return null;
  if (raw === PENDING_OPEN_INVALID) return { kind: "invalid" };
  if (!/^\d+$/.test(raw)) return { kind: "invalid" };
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? { kind: "id", id: value } : { kind: "invalid" };
}

export function consumePendingOpenRequest(): PendingOpenRequest | null {
  if (typeof document === "undefined") return null;
  const requested = parsePendingOpenRequest(document.cookie);
  document.cookie = PENDING_OPEN_COOKIE + "=; Max-Age=0; Path=/; SameSite=Lax";
  return requested;
}
