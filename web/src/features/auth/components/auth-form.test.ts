import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { messages } from "@/i18n/es";
import { AuthForm } from "./auth-form";

const mocks = vi.hoisted(() => ({
  useAuthForm: vi.fn(),
}));

vi.mock("@/features/auth/hooks/use-auth-form", () => ({
  useAuthForm: mocks.useAuthForm,
}));

function authFormState(overrides: Record<string, unknown> = {}) {
  return {
    error: "",
    nameError: undefined,
    emailError: undefined,
    passwordError: undefined,
    passwordConfirmationError: undefined,
    nameInvalid: undefined,
    emailInvalid: undefined,
    passwordInvalid: undefined,
    passwordConfirmationInvalid: undefined,
    nameDescribedBy: undefined,
    emailDescribedBy: undefined,
    passwordDescribedBy: undefined,
    passwordConfirmationDescribedBy: undefined,
    handleSubmit: vi.fn(),
    handleFieldChange: vi.fn(),
    handleFieldBlur: vi.fn(),
    nameInputRef: undefined,
    emailInputRef: vi.fn(),
    pending: false,
    submitLabel: "Entrar",
    ...overrides,
  };
}

beforeEach(() => {
  mocks.useAuthForm.mockReturnValue(authFormState());
});

describe("AuthForm", () => {
  it("incluye novalidate en el formulario", () => {
    const html = renderToStaticMarkup(createElement(AuthForm, { mode: "login" }));
    expect(html.toLowerCase()).toContain("novalidate");
  });

  it("pone el pie en una sola fila con ambos links en login", () => {
    const html = renderToStaticMarkup(createElement(AuthForm, { mode: "login" }));
    expect(html).toContain("justify-between");
    expect(html).toContain(messages.auth.login.alternativeLabel);
    expect(html).toContain(messages.auth.tryWithoutAccount);
    expect(html).toContain('href="/register"');
    expect(html).toContain('href="/prueba"');
  });

  it("pone el pie en una sola fila con ambos links en register", () => {
    mocks.useAuthForm.mockReturnValue(
      authFormState({
        nameInputRef: vi.fn(),
        emailInputRef: undefined,
        submitLabel: "Crear cuenta",
      }),
    );
    const html = renderToStaticMarkup(createElement(AuthForm, { mode: "register" }));
    expect(html).toContain("justify-between");
    expect(html).toContain(messages.auth.register.alternativeLabel);
    expect(html).toContain(messages.auth.tryWithoutAccount);
  });

  it("usa callback ref para el foco inicial sin autoFocus ni useEffect", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/features/auth/components/auth-form.tsx"),
      "utf8",
    );
    const hookSource = readFileSync(
      resolve(process.cwd(), "src/features/auth/hooks/use-auth-form.ts"),
      "utf8",
    );
    expect(hookSource).toContain("firstInputRef");
    expect(hookSource).toContain("no usar autoFocus");
    expect(source).not.toMatch(/\bautoFocus\b/);
    expect(source).not.toMatch(/\buseEffect\b/);
  });

  it("marca campos requeridos y muestra la leyenda de i18n", () => {
    mocks.useAuthForm.mockReturnValue(
      authFormState({
        nameInputRef: vi.fn(),
        emailInputRef: undefined,
        submitLabel: "Crear cuenta",
      }),
    );
    const html = renderToStaticMarkup(createElement(AuthForm, { mode: "register" }));
    expect(html).toContain(messages.auth.requiredFieldsHint);
    expect(html).toContain("aria-hidden");
    expect(html).toContain("*");
  });
});
