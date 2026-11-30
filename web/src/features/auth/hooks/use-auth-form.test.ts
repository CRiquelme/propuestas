import type { SyntheticEvent } from "react";
import type { AuthUser } from "@/features/auth/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authCopy } from "@/features/auth/lib/copy/auth-copy";
import { useAuthForm } from "./use-auth-form";

type MutationOptions = {
  mutationFn: (data: FormData) => Promise<AuthUser>;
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

function form(fields: Record<string, string>): FormData {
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

beforeEach(() => {
  vi.clearAllMocks();
  mocks.state.options = undefined;
  mocks.state.error = null;
  mocks.state.pending = false;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useAuthForm", () => {
  it("envía login con los campos y navega tras el éxito", async () => {
    mocks.login.mockResolvedValue(user);
    const hook = useAuthForm("login");

    await expect(
      options().mutationFn(form({ email: user.email, password: "clave1234" })),
    ).resolves.toEqual(user);
    expect(mocks.login).toHaveBeenCalledWith(expect.any(String), user.email, "clave1234");

    hook.submit(form({}));
    expect(mocks.mutate).toHaveBeenCalledTimes(1);

    options().onSuccess?.(user);
    expect(mocks.push).toHaveBeenCalledWith("/proposals");
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  it("envía registro con la confirmación de contraseña", async () => {
    mocks.register.mockResolvedValue(user);
    useAuthForm("register");

    await expect(
      options().mutationFn(
        form({
          name: "Ana",
          email: user.email,
          password: "clave1234",
          password_confirmation: "clave1234",
        }),
      ),
    ).resolves.toEqual(user);
    expect(mocks.register).toHaveBeenCalledWith(
      expect.any(String),
      "Ana",
      user.email,
      "clave1234",
      "clave1234",
    );
    expect(mocks.login).not.toHaveBeenCalled();
  });

  it("rechaza con Zod una contraseña corta antes de pedir login", async () => {
    useAuthForm("login");

    await expect(
      options().mutationFn(form({ email: user.email, password: "corta" })),
    ).rejects.toThrow("La contraseña debe tener al menos 8 caracteres.");
    expect(mocks.login).not.toHaveBeenCalled();
  });

  it("rechaza con Zod una confirmación distinta antes de registrar", async () => {
    useAuthForm("register");

    await expect(
      options().mutationFn(
        form({
          name: "Ana",
          email: user.email,
          password: "clave1234",
          password_confirmation: "otra-clave",
        }),
      ),
    ).rejects.toThrow("Las contraseñas no coinciden.");
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("expone el mensaje de error y el estado pendiente", () => {
    mocks.state.error = new Error("Credenciales inválidas");
    mocks.state.pending = true;

    const hook = useAuthForm("login");
    expect(hook.error).toBe("Credenciales inválidas");
    expect(hook.pending).toBe(true);
  });

  it("usa el error genérico del copy cuando el fallo no es un Error", () => {
    mocks.state.error = {} as Error;

    expect(useAuthForm("login").error).toBe(authCopy.genericError);
  });

  it("resuelve la etiqueta del botón según pending", () => {
    expect(useAuthForm("login").submitLabel).toBe("Entrar");

    mocks.state.pending = true;
    expect(useAuthForm("register").submitLabel).toBe("Enviando…");
  });

  it("el handler del formulario previene el envío y delega en submit", () => {
    const hook = useAuthForm("login");
    const data = form({ email: user.email, password: "clave1234" });
    const FormDataMock = vi.fn(function (this: unknown) {
      return data;
    });
    vi.stubGlobal("FormData", FormDataMock);
    const preventDefault = vi.fn();
    const currentTarget = {};

    hook.handleSubmit({
      preventDefault,
      currentTarget,
    } as unknown as SyntheticEvent<HTMLFormElement>);

    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(FormDataMock).toHaveBeenCalledWith(currentTarget);
    expect(mocks.mutate).toHaveBeenCalledWith(data);
  });
});
