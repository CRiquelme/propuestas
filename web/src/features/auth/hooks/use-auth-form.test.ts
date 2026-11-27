import type { AuthUser } from "@/features/auth/api";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

  it("expone el mensaje de error y el estado pendiente", () => {
    mocks.state.error = new Error("Credenciales inválidas");
    mocks.state.pending = true;

    const hook = useAuthForm("login");
    expect(hook.error).toBe("Credenciales inválidas");
    expect(hook.pending).toBe(true);
  });
});
