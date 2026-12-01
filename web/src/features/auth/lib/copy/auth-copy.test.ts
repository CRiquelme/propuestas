import type { AuthMode } from "@/types";
import { describe, expect, it } from "vitest";
import { commonCopy } from "@/shared/copy/copy";
import { authCopy } from "./auth-copy";

function textosDelModo(modo: AuthMode): string[] {
  return Object.values(authCopy[modo]).filter(
    (valor): valor is string => typeof valor === "string",
  );
}

describe("authCopy", () => {
  it("define los textos compartidos del formulario", () => {
    expect(authCopy.fields).toEqual({
      name: "Nombre",
      password: "Contraseña",
      passwordConfirmation: "Confirmar contraseña",
    });
    expect(authCopy.tryWithoutAccount).toBe("Probar sin cuenta");
    expect(authCopy.genericError).toBe("No se pudo completar la solicitud.");
  });

  it("define los textos del login", () => {
    expect(authCopy.login).toEqual({
      title: "Iniciar sesión",
      submitLabel: "Entrar",
      pendingLabel: "Enviando…",
      passwordAutoComplete: "current-password",
      alternativePrompt: "¿No tienes cuenta?",
      alternativeLabel: "Regístrate",
      alternativeHref: "/register",
      showRegisterFields: false,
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
      showRegisterFields: true,
    });
  });

  it("solo muestra los campos de registro en register", () => {
    expect(authCopy.login.showRegisterFields).toBe(false);
    expect(authCopy.register.showRegisterFields).toBe(true);
  });

  it("no repite textos entre modos salvo los permitidos", () => {
    textosDelModo("login").forEach((texto) => {
      if (texto !== authCopy.login.pendingLabel) {
        expect(textosDelModo("register")).not.toContain(texto);
      }
    });
    expect(authCopy.login.pendingLabel).toBe(authCopy.register.pendingLabel);
    expect(authCopy.register.title).toBe(authCopy.register.submitLabel);
  });

  it("toma del copy común los textos compartidos", () => {
    expect(authCopy).not.toHaveProperty("formDescription");
    const textosPropios = [
      ...Object.values(authCopy.fields),
      authCopy.tryWithoutAccount,
      authCopy.genericError,
      ...textosDelModo("login"),
      ...textosDelModo("register"),
    ];
    expect(textosPropios).not.toContain(commonCopy.email);
  });
});
