import { loginFormSchema, registerFormSchema } from "@/features/auth/api/schemas/auth";
import { messages } from "@/i18n/es";
import { ApiValidationError, fieldErrorsFromZod } from "@/lib/api-request";
import type { AuthBlurRelated, AuthFieldName, AuthMode, AuthPayload, FieldErrors } from "@/types";
import { z } from "zod";

export const AUTH_FIELD_ORDER = ["name", "email", "password", "password_confirmation"] as const;

const v = messages.validation;

const nameSchema = z.string().trim().min(1, v.nameRequired).max(255, v.nameMax);
const emailSchema = z
  .string()
  .trim()
  .min(1, v.emailRequired)
  .max(255, v.emailMax)
  .transform((value) => value.toLowerCase())
  .pipe(z.email(v.emailInvalid));
const loginPasswordSchema = z.string().min(1, v.passwordRequired);
const registerPasswordSchema = z.string().min(8, v.passwordMin);

export function field(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

export function parseAuthForm(mode: AuthMode, data: FormData) {
  if (mode === "login") {
    return loginFormSchema.safeParse({
      email: field(data, "email"),
      password: field(data, "password"),
    });
  }
  return registerFormSchema.safeParse({
    name: field(data, "name"),
    email: field(data, "email"),
    password: field(data, "password"),
    password_confirmation: field(data, "password_confirmation"),
  });
}

export function prepareAuthSubmit(
  mode: AuthMode,
  data: FormData,
): { ok: true; data: AuthPayload } | { ok: false; fieldErrors: FieldErrors } {
  const parsed = parseAuthForm(mode, data);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsFromZod(parsed.error) };
  return { ok: true, data: parsed.data };
}

export function firstInvalidField(errors: FieldErrors): AuthFieldName | null {
  for (const name of AUTH_FIELD_ORDER) {
    if (errors[name]) return name;
  }
  return null;
}

export function focusAuthField(form: HTMLFormElement, name: string): void {
  const element = form.elements.namedItem(name);
  if (!element || !("focus" in element)) return;
  const focus = Reflect.get(element, "focus");
  if (typeof focus === "function") {
    Reflect.apply(focus, element, []);
  }
}

export function zodFieldErrors(error: z.ZodError): FieldErrors {
  return fieldErrorsFromZod(error);
}

export function apiFieldErrors(error: unknown): FieldErrors | null {
  return error instanceof ApiValidationError ? error.fieldErrors : null;
}

export function markTouchedFields(errors: FieldErrors): Partial<Record<AuthFieldName, boolean>> {
  return Object.fromEntries(Object.keys(errors).map((key) => [key, true]));
}

export function preventBlurOnMouseDown(event: { preventDefault: () => void }): void {
  event.preventDefault();
}

export function shouldSkipAuthFieldBlur(
  form: HTMLFormElement,
  related: EventTarget | null,
): boolean {
  // Evita setState en blur cuando el foco va al submit: ese re-render cancela el click.
  // Duck typing: sin instanceof DOM, para poder testear en Node.
  if (related == null || typeof related !== "object") return true;
  const target = related as AuthBlurRelated;
  if (typeof target.nodeType !== "number") return true;
  if (!form.contains(related as Node)) return true;
  if (typeof target.closest !== "function") return false;
  const submit = target.closest("button, input");
  return submit?.type === "submit";
}

export function revalidateAuthField(
  mode: AuthMode,
  name: AuthFieldName,
  values: Record<string, string>,
): string | undefined {
  const raw = values[name] ?? "";
  if (name === "name") {
    const parsed = nameSchema.safeParse(raw);
    return parsed.success ? undefined : parsed.error.issues[0]?.message;
  }
  if (name === "email") {
    const parsed = emailSchema.safeParse(raw);
    return parsed.success ? undefined : parsed.error.issues[0]?.message;
  }
  if (name === "password") {
    const schema = mode === "login" ? loginPasswordSchema : registerPasswordSchema;
    const parsed = schema.safeParse(raw);
    return parsed.success ? undefined : parsed.error.issues[0]?.message;
  }
  if (mode === "login") return undefined;
  if (raw.length === 0) return v.passwordRequired;
  if (raw !== (values.password ?? "")) return v.passwordConfirmation;
  return undefined;
}

export function mergeFieldError(
  current: FieldErrors,
  name: string,
  message: string | undefined,
): FieldErrors {
  const next: FieldErrors = {};
  for (const [key, value] of Object.entries(current)) {
    if (key !== name) next[key] = value;
  }
  if (message) next[name] = message;
  return next;
}
