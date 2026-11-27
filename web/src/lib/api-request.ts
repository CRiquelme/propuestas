export type ErrorMessageFor = (status: number, payload: unknown) => string | undefined;

export const TITLE_TOO_LONG_MESSAGE = "El título admite hasta 255 caracteres";

function hasTitleLengthError(payload: unknown): boolean {
  if (typeof payload !== "object" || payload === null || !("errors" in payload)) return false;
  const errors = payload.errors;
  if (typeof errors !== "object" || errors === null || !("title" in errors)) return false;
  const titleErrors = errors.title;
  return (
    Array.isArray(titleErrors) &&
    titleErrors.some((message: unknown) => typeof message === "string" && message.includes("255"))
  );
}

export const titleTooLongError: ErrorMessageFor = (status, payload) =>
  status === 422 && hasTitleLengthError(payload) ? TITLE_TOO_LONG_MESSAGE : undefined;

function hasMessage(payload: unknown): payload is { message: string } {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  );
}

function hasErrors(payload: unknown): boolean {
  return typeof payload === "object" && payload !== null && "errors" in payload;
}

export function csrfHeaderValue(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const cookie = document.cookie.split("; ").find((entry) => entry.startsWith("XSRF-TOKEN="));
  return cookie === undefined ? undefined : decodeURIComponent(cookie.slice("XSRF-TOKEN=".length));
}

export function jsonInit(method: string, body?: unknown): RequestInit {
  const csrf = csrfHeaderValue();
  return {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(csrf === undefined ? {} : { "X-XSRF-TOKEN": csrf }),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  };
}

export async function request<T>(
  url: string,
  init: RequestInit,
  messageFor?: ErrorMessageFor,
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  const response = await fetch(url, { credentials: "include", ...init, headers });
  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    const mapped = messageFor?.(response.status, payload);
    if (mapped !== undefined) throw new Error(mapped);
    if (hasMessage(payload)) throw new Error(payload.message);
    if (hasErrors(payload)) throw new Error("Revisa los datos ingresados.");
    throw new Error("No se pudo completar la solicitud.");
  }
  return (await response.json()) as T;
}
