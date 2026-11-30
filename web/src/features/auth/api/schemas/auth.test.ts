import { describe, expect, it } from "vitest";
import { loginFormSchema, registerFormSchema } from "./auth";

describe("esquemas de auth", () => {
  it("acepta credenciales de login válidas", () => {
    expect(
      loginFormSchema.safeParse({ email: "ana@example.cl", password: "clave1234" }).success,
    ).toBe(true);
  });

  it("rechaza correo inválido y contraseña corta", () => {
    const result = loginFormSchema.safeParse({ email: "no-correo", password: "corta" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toEqual([
        "Escribe un correo válido.",
        "La contraseña debe tener al menos 8 caracteres.",
      ]);
    }
  });

  it("exige nombre y confirmación igual en registro", () => {
    const base = {
      name: "Ana",
      email: "ana@example.cl",
      password: "clave1234",
      password_confirmation: "clave1234",
    };
    expect(registerFormSchema.safeParse(base).success).toBe(true);

    const result = registerFormSchema.safeParse({
      ...base,
      password_confirmation: "otra-clave",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Las contraseñas no coinciden.");
    }
  });
});
