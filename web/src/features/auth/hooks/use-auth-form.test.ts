import type { SyntheticEvent } from "react";
import type { AuthUser } from "@/features/auth/api";
import fc from "fast-check";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { messages } from "@/i18n/es";
import { ApiValidationError } from "@/lib/api-request";
import {
  apiFieldErrors,
  mergeFieldError,
  prepareAuthSubmit,
  revalidateAuthField,
  preventBlurOnMouseDown,
  shouldSkipAuthFieldBlur,
} from "./auth-form-helpers";
import { useAuthForm } from "./use-auth-form";

type AuthPayload = {
  email: string;
  password: string;
  name?: string;
  password_confirmation?: string;
};

type MutationOptions = {
  mutationFn: (data: AuthPayload) => Promise<AuthUser>;
  onSuccess?: (user: AuthUser) => void;
};

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  mutate: vi.fn(),
  state: {
    options: undefined as MutationOptions | undefined,
    error: null as Error | null,
    pending: false,
  },
}));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: <T>(initial: T | (() => T)) => {
      const value = typeof initial === "function" ? (initial as () => T)() : initial;
      return [value, vi.fn()] as const;
    },
    useRef: <T>(initial: T) => ({ current: initial }),
    useCallback: <A extends unknown[], R>(fn: (...args: A) => R) => fn,
  };
});
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));
vi.mock("@/features/auth/api", () => ({ login: mocks.login, register: mocks.register }));
vi.mock("@tanstack/react-query", () => ({
  useMutation: (options: MutationOptions) => {
    mocks.state.options = options;
    return { mutate: mocks.mutate, error: mocks.state.error, isPending: mocks.state.pending };
  },
}));

function formData(fields: Record<string, string>): FormData {
  const data = new FormData();
  Object.entries(fields).forEach(([name, value]) => {
    data.set(name, value);
  });
  return data;
}

function options(): MutationOptions {
  const current = mocks.state.options;
  if (current === undefined) throw new Error("useMutation no recibió opciones.");
  return current;
}

const user: AuthUser = { id: 1, name: "Ana", email: "ana@example.cl" };
const v = messages.validation;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.state.options = undefined;
  mocks.state.error = null;
  mocks.state.pending = false;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("prepareAuthSubmit", () => {
  it("devuelve todos los errores por campo", () => {
    const prepared = prepareAuthSubmit(
      "register",
      formData({
        name: "",
        email: "abc",
        password: "corta",
        password_confirmation: "otra",
      }),
    );
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(prepared.fieldErrors.name).toBe(v.nameRequired);
    expect(prepared.fieldErrors.email).toBe(v.emailInvalid);
    expect(prepared.fieldErrors.password).toBe(v.passwordMin);
    expect(prepared.fieldErrors.password_confirmation).toBe(v.passwordConfirmation);
  });

  it("devuelve errores en todos los campos del registro vacio", () => {
    const prepared = prepareAuthSubmit(
      "register",
      formData({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
      }),
    );
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(prepared.fieldErrors.name).toBe(v.nameRequired);
    expect(prepared.fieldErrors.email).toBe(v.emailRequired);
    expect(prepared.fieldErrors.password).toBe(v.passwordMin);
    expect(prepared.fieldErrors.password_confirmation).toBe(v.passwordRequired);
  });

  it("normaliza el correo antes de devolver el payload", () => {
    const prepared = prepareAuthSubmit(
      "login",
      formData({ email: "  Ana@Example.CL ", password: "x" }),
    );
    expect(prepared.ok).toBe(true);
    if (!prepared.ok) return;
    expect(prepared.data).toEqual({ email: "ana@example.cl", password: "x" });
  });
});

describe("revalidateAuthField y apiFieldErrors", () => {
  it("limpia el error al corregir el campo", () => {
    expect(revalidateAuthField("login", "email", { email: "abc" })).toBe(v.emailInvalid);
    expect(revalidateAuthField("login", "email", { email: "ana@example.cl" })).toBeUndefined();
    expect(mergeFieldError({ email: v.emailInvalid }, "email", undefined)).toEqual({});
  });

  it("mapea ApiValidationError a fieldErrors", () => {
    const error = new ApiValidationError({ email: v.emailUnique });
    expect(apiFieldErrors(error)).toEqual({ email: v.emailUnique });
    expect(apiFieldErrors(new Error("Correo o contraseña incorrectos"))).toBeNull();
  });
});

describe("useAuthForm", () => {
  it("envía login con los campos parseados y navega tras el éxito", async () => {
    mocks.login.mockResolvedValue(user);
    useAuthForm("login");

    await expect(
      options().mutationFn({ email: user.email, password: "clave1234" }),
    ).resolves.toEqual(user);
    expect(mocks.login).toHaveBeenCalledWith(expect.any(String), user.email, "clave1234");

    options().onSuccess?.(user);
    expect(mocks.push).toHaveBeenCalledWith("/proposals");
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  it("envía registro con la confirmación de contraseña", async () => {
    mocks.register.mockResolvedValue(user);
    useAuthForm("register");

    await expect(
      options().mutationFn({
        name: "Ana",
        email: user.email,
        password: "clave1234",
        password_confirmation: "clave1234",
      }),
    ).resolves.toEqual(user);
    expect(mocks.register).toHaveBeenCalledWith(
      expect.any(String),
      "Ana",
      user.email,
      "clave1234",
      "clave1234",
    );
  });

  it("no llama a la API cuando Zod falla y enfoca el primer campo", () => {
    const hook = useAuthForm("register");
    const focus = vi.fn();
    const data = formData({
      name: "",
      email: "abc",
      password: "",
      password_confirmation: "",
    });
    const FormDataMock = vi.fn(function FormDataMock() {
      return data;
    });
    vi.stubGlobal("FormData", FormDataMock);
    const currentTarget = {
      elements: {
        namedItem: (name: string) => (name === "name" ? { focus } : null),
      },
    };

    hook.handleSubmit({
      preventDefault: vi.fn(),
      currentTarget,
    } as unknown as SyntheticEvent<HTMLFormElement>);

    expect(mocks.mutate).not.toHaveBeenCalled();
    expect(focus).toHaveBeenCalled();
  });

  it("mapea 422 a campo mediante onError de mutate", () => {
    const hook = useAuthForm("register");
    const focus = vi.fn();
    const data = formData({
      name: "Ana",
      email: user.email,
      password: "clave1234",
      password_confirmation: "clave1234",
    });
    const FormDataMock = vi.fn(function FormDataMock() {
      return data;
    });
    vi.stubGlobal("FormData", FormDataMock);
    const currentTarget = {
      elements: {
        namedItem: (name: string) => (name === "email" ? { focus } : null),
      },
    };
    mocks.mutate.mockImplementation((_payload, opts: { onError: (error: Error) => void }) => {
      opts.onError(new ApiValidationError({ email: v.emailUnique }));
    });

    hook.handleSubmit({
      preventDefault: vi.fn(),
      currentTarget,
    } as unknown as SyntheticEvent<HTMLFormElement>);

    expect(mocks.mutate).toHaveBeenCalled();
    expect(focus).toHaveBeenCalled();
  });

  it("usa onError global para credenciales incorrectas", () => {
    useAuthForm("login");
    const data = formData({ email: user.email, password: "clave1234" });
    const FormDataMock = vi.fn(function FormDataMock() {
      return data;
    });
    vi.stubGlobal("FormData", FormDataMock);
    let captured: ((error: Error) => void) | undefined;
    mocks.mutate.mockImplementation((_payload, opts: { onError: (error: Error) => void }) => {
      captured = opts.onError;
    });

    useAuthForm("login").handleSubmit({
      preventDefault: vi.fn(),
      currentTarget: { elements: { namedItem: () => null } },
    } as unknown as SyntheticEvent<HTMLFormElement>);

    expect(captured).toBeTypeOf("function");
  });

  it("resuelve la etiqueta del botón según pending", () => {
    expect(useAuthForm("login").submitLabel).toBe("Entrar");
    mocks.state.pending = true;
    expect(useAuthForm("register").submitLabel).toBe("Enviando…");
  });
});

describe("prepareAuthSubmit properties", () => {
  it("incluye error para cada campo invalido a la vez en registro", () => {
    const invalidName = fc.constantFrom("", "   ");
    const invalidEmail = fc.constantFrom("", "   ", "abc", "sin-arroba");
    const invalidPassword = fc.string({ minLength: 0, maxLength: 7 });
    fc.assert(
      fc.property(invalidName, invalidEmail, invalidPassword, (name, email, password) => {
        const prepared = prepareAuthSubmit(
          "register",
          formData({
            name,
            email,
            password,
            password_confirmation: "",
          }),
        );
        expect(prepared.ok).toBe(false);
        if (prepared.ok) return;
        expect(prepared.fieldErrors.name).toBeTypeOf("string");
        expect(prepared.fieldErrors.email).toBeTypeOf("string");
        expect(prepared.fieldErrors.password).toBeTypeOf("string");
        expect(prepared.fieldErrors.password_confirmation).toBeTypeOf("string");
        expect(Object.keys(prepared.fieldErrors).sort()).toEqual(
          ["email", "name", "password", "password_confirmation"].sort(),
        );
      }),
      { numRuns: 30 },
    );
  });
});

describe("shouldSkipAuthFieldBlur", () => {
  it("omite validacion cuando relatedTarget es el boton submit", () => {
    const submit = {
      nodeType: 1,
      type: "submit",
      closest: () => submit,
    };
    const form = {
      contains: (node: unknown) => node === submit,
    } as HTMLFormElement;
    expect(shouldSkipAuthFieldBlur(form, submit as unknown as EventTarget)).toBe(true);
  });

  it("omite validacion cuando relatedTarget sale del form", () => {
    const outside = { nodeType: 1, closest: () => null };
    const form = {
      contains: () => false,
    } as unknown as HTMLFormElement;
    expect(shouldSkipAuthFieldBlur(form, outside as unknown as EventTarget)).toBe(true);
  });

  it("no omite validacion al mover foco a otro input del form", () => {
    const other = {
      nodeType: 1,
      type: "email",
      closest: () => other,
    };
    const form = {
      contains: (node: unknown) => node === other,
    } as HTMLFormElement;
    expect(shouldSkipAuthFieldBlur(form, other as unknown as EventTarget)).toBe(false);
  });
});

describe("carrera blur vs submit", () => {
  it("blur hacia submit se omite y prepareAuthSubmit entrega todos los errores juntos", () => {
    const submit = {
      nodeType: 1,
      type: "submit",
      closest: () => submit,
    };
    const form = {
      contains: (node: unknown) => node === submit,
    } as HTMLFormElement;

    expect(shouldSkipAuthFieldBlur(form, submit as unknown as EventTarget)).toBe(true);

    const prepared = prepareAuthSubmit(
      "register",
      formData({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
      }),
    );
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(prepared.fieldErrors).toEqual({
      name: v.nameRequired,
      email: v.emailRequired,
      password: v.passwordMin,
      password_confirmation: v.passwordRequired,
    });
  });
});

describe("preventBlurOnMouseDown", () => {
  it("llama preventDefault", () => {
    const preventDefault = vi.fn();
    preventBlurOnMouseDown({ preventDefault });
    expect(preventDefault).toHaveBeenCalledTimes(1);
  });
});
