export const PENDING_OPEN_COOKIE = "propuestas_open_request";

export function parsePendingOpenId(cookieHeader: string): number | null {
  const entry = cookieHeader.split("; ").find((cookie) => cookie.startsWith(PENDING_OPEN_COOKIE + "="));
  const raw = entry?.slice(PENDING_OPEN_COOKIE.length + 1);
  if (raw === undefined || !/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function consumePendingOpenId(): number | null {
  if (typeof document === "undefined") return null;
  const requested = parsePendingOpenId(document.cookie);
  document.cookie = PENDING_OPEN_COOKIE + "=; Max-Age=0; Path=/; SameSite=Lax";
  return requested;
}
