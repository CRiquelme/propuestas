import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/es";
import { AUTH_NAME_MAX, loginFormSchema, registerFieldsSchema, registerFormSchema } from "./auth";

const v = messages.validation;

describe("esquemas de auth", () => {
  it("acepta credenciales de login validas", () => {
    expect(loginFormSchema.safeParse({ email: "ana@example.cl", password: "x" }).success).toBe(
      true,
    );
  });

  it("en login solo exige password no vacia y no aplica min 8", () => {
    expect(loginFormSchema.safeParse({ email: "ana@example.cl", password: "corta" }).success).toBe(
      true,
    );
    const empty = loginFormSchema.safeParse({ email: "ana@example.cl", password: "" });
    expect(empty.success).toBe(false);
    if (!empty.success) {
      expect(empty.error.issues[0]?.message).toBe(v.passwordRequired);
    }
  });

  it("rechaza correo invalido en login", () => {
    const result = loginFormSchema.safeParse({ email: "no-correo", password: "x" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toEqual([v.emailInvalid]);
    }
  });

  it("normaliza correo con trim y minusculas", () => {
    const result = loginFormSchema.safeParse({
      email: "  Carlos@Example.CL  ",
      password: "secreto",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("carlos@example.cl");
  });

  it("exige nombre y confirmacion igual en registro", () => {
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
      expect(result.error.issues[0]?.message).toBe(v.passwordConfirmation);
    }
  });

  it("en registro rechaza password menor a 8", () => {
    const result = registerFormSchema.safeParse({
      name: "Ana",
      email: "ana@example.cl",
      password: "corta",
      password_confirmation: "corta",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message === v.passwordMin)).toBe(true);
    }
  });
});

describe("properties de esquemas zod auth", () => {
  it("cualquier string >255 falla en name y <=255 valido pasa", () => {
    fc.assert(
      fc.property(fc.integer({ min: 256, max: 300 }), (length) => {
        expect(registerFieldsSchema.shape.name.safeParse("a".repeat(length)).success).toBe(false);
      }),
      { numRuns: 20 },
    );
    fc.assert(
      fc.property(fc.integer({ min: 1, max: AUTH_NAME_MAX }), (length) => {
        expect(registerFieldsSchema.shape.name.safeParse("a".repeat(length)).success).toBe(true);
      }),
      { numRuns: 20 },
    );
  });

  it("correo con mayusculas/espacios se normaliza e idempotente", () => {
    fc.assert(
      fc.property(
        fc
          .tuple(fc.stringMatching(/^[A-Za-z0-9]{1,12}$/), fc.stringMatching(/^[A-Za-z0-9]{1,12}$/))
          .map(([local, domain]) => `  ${local}@${domain}.CL  `),
        (email) => {
          const first = loginFormSchema.safeParse({ email, password: "x" });
          expect(first.success).toBe(true);
          if (!first.success) return;
          expect(first.data.email).toBe(first.data.email.trim().toLowerCase());
          const second = loginFormSchema.safeParse({
            email: first.data.email,
            password: "x",
          });
          expect(second.success).toBe(true);
          if (second.success) expect(second.data.email).toBe(first.data.email);
        },
      ),
      { numRuns: 30 },
    );
  });

  it("password <8 falla en registro y >=8 pasa con confirmacion igual", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 7 }), (length) => {
        const password = "a".repeat(length);
        expect(
          registerFormSchema.safeParse({
            name: "Ana",
            email: "ana@example.cl",
            password,
            password_confirmation: password,
          }).success,
        ).toBe(false);
      }),
      { numRuns: 8 },
    );
    fc.assert(
      fc.property(fc.integer({ min: 8, max: 40 }), (length) => {
        const password = "a".repeat(length);
        expect(
          registerFormSchema.safeParse({
            name: "Ana",
            email: "ana@example.cl",
            password,
            password_confirmation: password,
          }).success,
        ).toBe(true);
      }),
      { numRuns: 20 },
    );
  });

  it("password_confirmation distinto siempre falla", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 8, maxLength: 20 }),
        fc.string({ minLength: 8, maxLength: 20 }),
        (password, other) => {
          fc.pre(password !== other);
          const result = registerFormSchema.safeParse({
            name: "Ana",
            email: "ana@example.cl",
            password,
            password_confirmation: other,
          });
          expect(result.success).toBe(false);
          if (!result.success) {
            expect(
              result.error.issues.some((issue) => issue.message === v.passwordConfirmation),
            ).toBe(true);
          }
        },
      ),
      { numRuns: 30 },
    );
  });
});
