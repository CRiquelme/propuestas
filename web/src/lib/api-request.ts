import type { ErrorMessageFor, FieldErrors } from "@/types";
import { z } from "zod";

export const TITLE_TOO_LONG_MESSAGE = "El título admite hasta 255 caracteres";
const UNEXPECTED_RESPONSE_MESSAGE = "Respuesta inesperada del servidor.";
const REVIEW_DATA_MESSAGE = "Revisa los datos ingresados.";

export class ApiValidationError extends Error {
  readonly fieldErrors: FieldErrors;

  constructor(fieldErrors: FieldErrors, message = REVIEW_DATA_MESSAGE) {
    super(message);
    this.name = "ApiValidationError";
    this.fieldErrors = fieldErrors;
  }
}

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

function fieldErrorsFromPayload(payload: unknown): FieldErrors | null {
  if (typeof payload !== "object" || payload === null || !("errors" in payload)) return null;
  const errors = payload.errors;
  if (typeof errors !== "object" || errors === null) return null;
  const fieldErrors: FieldErrors = {};
  for (const [field, messages] of Object.entries(errors)) {
    if (!Array.isArray(messages)) continue;
    const first = messages.find(
      (message): message is string => typeof message === "string" && message.length > 0,
    );
    if (first !== undefined) fieldErrors[field] = first;
  }
  return Object.keys(fieldErrors).length > 0 ? fieldErrors : null;
}

export function apiResponseSchema<Schema extends z.ZodType>(schema: Schema) {
  return z.object({ data: schema });
}

export function firstZodMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? REVIEW_DATA_MESSAGE;
}

export function fieldErrorsFromZod(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string" || key in fieldErrors) continue;
    fieldErrors[key] = issue.message;
  }
  return fieldErrors;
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

export async function request<Schema extends z.ZodType>(
  url: string,
  init: RequestInit,
  schema: Schema,
  messageFor?: ErrorMessageFor,
): Promise<z.output<Schema>> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  const response = await fetch(url, { credentials: "include", ...init, headers });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const mapped = messageFor?.(response.status, payload);
    if (mapped !== undefined) throw new Error(mapped);
    if (response.status === 422) {
      const fieldErrors = fieldErrorsFromPayload(payload);
      if (fieldErrors !== null) {
        const message = hasMessage(payload) ? payload.message : REVIEW_DATA_MESSAGE;
        throw new ApiValidationError(fieldErrors, message);
      }
    }
    if (hasMessage(payload)) throw new Error(payload.message);
    if (fieldErrorsFromPayload(payload) !== null) throw new Error(REVIEW_DATA_MESSAGE);
    throw new Error("No se pudo completar la solicitud.");
  }
  const parsed = schema.safeParse(payload);
  if (!parsed.success) throw new Error(UNEXPECTED_RESPONSE_MESSAGE);
  return parsed.data;
}
