"use client";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type SyntheticEvent,
} from "react";
import { login, register } from "@/features/auth/api";
import {
  apiFieldErrors,
  firstInvalidField,
  focusAuthField,
  markTouchedFields,
  mergeFieldError,
  prepareAuthSubmit,
  revalidateAuthField,
} from "@/features/auth/hooks/auth-form-helpers";
import { ariaInvalid } from "@/shared/format/aria";
import { messages } from "@/i18n/es";
import type { AuthFieldName, AuthMode, AuthPayload, FieldErrors } from "@/types";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

function readValues(form: HTMLFormElement): Record<string, string> {
  const data = new FormData(form);
  const values: Record<string, string> = {};
  for (const [key, value] of data.entries()) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

export function useAuthForm(mode: AuthMode) {
  const router = useRouter();
  const { genericError } = messages.auth;
  const { pendingLabel, submitLabel } = messages.auth[mode];
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<AuthFieldName, boolean>>>({});
  const [formError, setFormError] = useState("");

  const mutation = useMutation({
    mutationFn: async (payload: AuthPayload) => {
      if (mode === "login") {
        return login(apiUrl, payload.email, payload.password);
      }
      if (!("name" in payload)) {
        throw new Error(genericError);
      }
      return register(
        apiUrl,
        payload.name,
        payload.email,
        payload.password,
        payload.password_confirmation,
      );
    },
    onSuccess: () => {
      router.push("/proposals");
      router.refresh();
    },
  });

  // Foco inicial pedido por el usuario en login/registro (no usar autoFocus: regla no-autofocus).
  // useEffect está prohibido en el repo: el callback ref enfoca al montar el primer input.
  const didFocusRef = useRef(false);
  const firstInputRef = useCallback((node: HTMLInputElement | null) => {
    if (!node || didFocusRef.current) return;
    didFocusRef.current = true;
    // Diferir un frame: evita pelear con el primer click/fill de Playwright tras el mount.
    window.requestAnimationFrame(() => {
      node.focus();
    });
  }, []);
  const showRegisterFields = messages.auth[mode].showRegisterFields;
  const nameInputRef = showRegisterFields ? firstInputRef : undefined;
  const emailInputRef = showRegisterFields ? undefined : firstInputRef;
  function syncFieldError(
    name: AuthFieldName,
    value: string,
    form: HTMLFormElement,
    force: boolean,
  ): void {
    setFormError("");
    if (!force && !touched[name] && !fieldErrors[name]) return;
    const values = { ...readValues(form), [name]: value };
    const message = revalidateAuthField(mode, name, values);
    setFieldErrors((current) => mergeFieldError(current, name, message));
  }

  function handleFieldChange(event: ChangeEvent<HTMLInputElement>): void {
    const name = event.currentTarget.name as AuthFieldName;
    const form = event.currentTarget.form;
    if (!form) return;
    syncFieldError(name, event.currentTarget.value, form, false);
  }

  function handleFieldBlur(event: FocusEvent<HTMLInputElement>): void {
    const name = event.currentTarget.name as AuthFieldName;
    const form = event.currentTarget.form;
    const related = event.relatedTarget;
    if (!form) return;
    // Solo validar al mover el foco dentro del form. Si sale (Link del pie, etc.) un
    // setState aquí re-renderiza y cancela el click de navegación.
    if (!(related instanceof Node) || !form.contains(related)) {
      return;
    }
    setTouched((current) => ({ ...current, [name]: true }));
    syncFieldError(name, event.currentTarget.value, form, true);
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>): void {
    event.preventDefault();
    setFormError("");
    const form = event.currentTarget;
    const prepared = prepareAuthSubmit(mode, new FormData(form));
    if (!prepared.ok) {
      setFieldErrors(prepared.fieldErrors);
      setTouched(markTouchedFields(prepared.fieldErrors));
      const first = firstInvalidField(prepared.fieldErrors);
      if (first) focusAuthField(form, first);
      return;
    }
    setFieldErrors({});
    mutation.mutate(prepared.data, {
      onError: (error) => {
        const apiErrors = apiFieldErrors(error);
        if (apiErrors) {
          setFieldErrors(apiErrors);
          setTouched(markTouchedFields(apiErrors));
          const first = firstInvalidField(apiErrors);
          if (first) focusAuthField(form, first);
          return;
        }
        setFormError(error instanceof Error ? error.message : genericError);
      },
    });
  }

  const {
    name: nameError,
    email: emailError,
    password: passwordError,
    password_confirmation: passwordConfirmationError,
  } = fieldErrors;

  return {
    error: formError,
    nameError: nameError ?? null,
    emailError: emailError ?? null,
    passwordError: passwordError ?? null,
    passwordConfirmationError: passwordConfirmationError ?? null,
    nameInvalid: ariaInvalid(Boolean(nameError)),
    emailInvalid: ariaInvalid(Boolean(emailError)),
    passwordInvalid: ariaInvalid(Boolean(passwordError)),
    passwordConfirmationInvalid: ariaInvalid(Boolean(passwordConfirmationError)),
    nameDescribedBy: nameError ? "name-error" : undefined,
    emailDescribedBy: emailError ? "email-error" : undefined,
    passwordDescribedBy: passwordError ? "password-error" : undefined,
    passwordConfirmationDescribedBy: passwordConfirmationError
      ? "password_confirmation-error"
      : undefined,
    pending: mutation.isPending,
    submitLabel: mutation.isPending ? pendingLabel : submitLabel,
    nameInputRef,
    emailInputRef,
    handleSubmit,
    handleFieldChange,
    handleFieldBlur,
  };
}
