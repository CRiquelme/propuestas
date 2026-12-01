import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/es";
import type { AuthMode } from "@/types";

function textosDelModo(modo: AuthMode): string[] {
  return Object.values(messages.auth[modo]).flatMap((valor) =>
    typeof valor === "string" ? [valor] : [],
  );
}

describe("messages i18n es", () => {
  it("no define eyebrow ni subtítulos de relleno", () => {
    expect(messages.common).not.toHaveProperty("tagline");
    expect(messages.proposals.workspace).not.toHaveProperty("pageDescription");
    expect(messages.editor).not.toHaveProperty("eyebrow");
    expect(messages.editor).not.toHaveProperty("pageDescription");
  });

  it("define los textos compartidos de auth", () => {
    expect(messages.auth.fields).toEqual({
      name: "Nombre",
      password: "Contraseña",
      passwordConfirmation: "Confirmar contraseña",
    });
    expect(messages.auth.tryWithoutAccount).toBe("Probar sin cuenta");
    expect(messages.auth.genericError).toBe("No se pudo completar la solicitud.");
  });

  it("define los textos del login y del registro", () => {
    expect(messages.auth.login).toEqual({
      title: "Iniciar sesión",
      submitLabel: "Entrar",
      pendingLabel: "Enviando…",
      passwordAutoComplete: "current-password",
      alternativePrompt: "¿No tienes cuenta?",
      alternativeLabel: "Regístrate",
      alternativeHref: "/register",
      showRegisterFields: false,
    });
    expect(messages.auth.register).toEqual({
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

  it("no repite textos entre modos de auth salvo los permitidos", () => {
    textosDelModo("login").forEach((texto) => {
      if (texto !== messages.auth.login.pendingLabel) {
        expect(textosDelModo("register")).not.toContain(texto);
      }
    });
    expect(messages.auth.login.pendingLabel).toBe(messages.auth.register.pendingLabel);
    expect(messages.auth.register.title).toBe(messages.auth.register.submitLabel);
  });

  it("toma del common los textos compartidos sin duplicarlos en auth", () => {
    expect(messages.auth).not.toHaveProperty("formDescription");
    const textosPropios = [
      ...Object.values(messages.auth.fields),
      messages.auth.tryWithoutAccount,
      messages.auth.genericError,
      ...textosDelModo("login"),
      ...textosDelModo("register"),
    ];
    expect(textosPropios).not.toContain(messages.common.email);
  });

  it("define los textos de propuestas, editor, totales y errores", () => {
    expect(messages.proposals.workspace.emptyTitleCreate).toBe("Crea una propuesta");
    expect(messages.proposals.sidebar.create).toBe("Nueva propuesta");
    expect(messages.proposals.trial.banner).toBe("Modo prueba: nada de lo que hagas se guardará.");
    expect(messages.editor.delete.confirm).toBe("Eliminar");
    expect(messages.proposals.items.removeLabel(" Diseño ")).toBe("Quitar ítem: Diseño");
    expect(messages.proposals.items.removeLabel(null)).toBe("Quitar ítem: sin descripción");
    expect(messages.totals.rows.vat("19")).toBe("IVA (19%)");
    expect(messages.totals.rows.withholding("10")).toBe("Retención (10%)");
    expect(messages.errors.saveFailed).toContain("reintentar");
  });

  it("no usa «Cargando» en strings visibles", () => {
    const strings: string[] = [];
    const walk = (value: unknown): void => {
      if (typeof value === "string") {
        strings.push(value);
        return;
      }
      if (typeof value === "function" || value === null || value === undefined) return;
      if (Array.isArray(value)) {
        value.forEach(walk);
        return;
      }
      if (typeof value === "object") {
        Object.values(value).forEach(walk);
      }
    };
    walk(messages);
    expect(strings.filter((text) => text.startsWith("Cargando"))).toEqual([]);
  });
});
