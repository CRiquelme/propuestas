import { csrfHeaderValue, request, titleTooLongError } from "@/lib/api-request";

export type AuthUser = { id: number; name: string; email: string };

async function csrfCookie(apiBaseUrl: string): Promise<void> {
  const response = await fetch(apiBaseUrl + "/sanctum/csrf-cookie", { credentials: "include" });
  if (!response.ok) throw new Error("No se pudo iniciar la sesión segura.");
}

function authHeaders(withContentType: boolean): Record<string, string> {
  return {
    Accept: "application/json",
    ...(withContentType ? { "Content-Type": "application/json" } : {}),
    "X-XSRF-TOKEN": csrfHeaderValue() ?? "",
  };
}

export async function getCurrentUser(apiBaseUrl: string): Promise<AuthUser> {
  return (
    await request<{ data: AuthUser }>(
      apiBaseUrl + "/api/me",
      { cache: "no-store" },
      titleTooLongError,
    )
  ).data;
}

export async function login(
  apiBaseUrl: string,
  email: string,
  password: string,
): Promise<AuthUser> {
  await csrfCookie(apiBaseUrl);
  return (
    await request<{ data: AuthUser }>(
      apiBaseUrl + "/api/login",
      {
        method: "POST",
        credentials: "include",
        headers: authHeaders(true),
        body: JSON.stringify({ email, password }),
      },
      titleTooLongError,
    )
  ).data;
}

export async function register(
  apiBaseUrl: string,
  name: string,
  email: string,
  password: string,
  passwordConfirmation: string,
): Promise<AuthUser> {
  await csrfCookie(apiBaseUrl);
  return (
    await request<{ data: AuthUser }>(
      apiBaseUrl + "/api/register",
      {
        method: "POST",
        credentials: "include",
        headers: authHeaders(true),
        body: JSON.stringify({
          name,
          email,
          password,
          password_confirmation: passwordConfirmation,
        }),
      },
      titleTooLongError,
    )
  ).data;
}

export async function logout(apiBaseUrl: string): Promise<void> {
  await csrfCookie(apiBaseUrl);
  const response = await fetch(apiBaseUrl + "/api/logout", {
    method: "POST",
    credentials: "include",
    headers: authHeaders(false),
  });
  if (!response.ok) throw new Error("No se pudo cerrar la sesión.");
}
