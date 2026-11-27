import { describe, expect, it } from "vitest";
import { authCopy } from "./auth-copy";

describe("authCopy", () => {
  it("define los textos del login", () => {
    expect(authCopy.login).toEqual({
      title: "Iniciar sesión",
      submitLabel: "Entrar",
      pendingLabel: "Enviando…",
      passwordAutoComplete: "current-password",
      alternativePrompt: "¿No tienes cuenta?",
      alternativeLabel: "Regístrate",
      alternativeHref: "/register",
    });
  });

  it("define los textos del registro", () => {
    expect(authCopy.register).toEqual({
      title: "Crear cuenta",
      submitLabel: "Crear cuenta",
      pendingLabel: "Enviando…",
      passwordAutoComplete: "new-password",
      alternativePrompt: "¿Ya tienes cuenta?",
      alternativeLabel: "Inicia sesión",
      alternativeHref: "/login",
    });
  });
});
