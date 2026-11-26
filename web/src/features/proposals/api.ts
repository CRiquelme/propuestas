import type { ApiResponse, Proposal, ProposalItem, TaxRate } from "@/features/proposals/types";

export const TITLE_TOO_LONG_MESSAGE = "El título admite hasta 255 caracteres";

function hasTitleLengthError(payload: unknown): boolean {
  if (typeof payload !== "object" || payload === null || !("errors" in payload)) return false;
  const errors = payload.errors;
  if (typeof errors !== "object" || errors === null || !("title" in errors)) return false;
  const titleErrors = errors.title;
  return Array.isArray(titleErrors) && titleErrors.some((message: unknown) => typeof message === "string" && message.includes("255"));
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  const response = await fetch(url, { credentials: "include", ...init, headers });
  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    if (response.status === 422 && hasTitleLengthError(payload)) throw new Error(TITLE_TOO_LONG_MESSAGE);
    if (typeof payload === "object" && payload !== null && "message" in payload && typeof payload.message === "string") {
      throw new Error(payload.message);
    }
    if (typeof payload === "object" && payload !== null && "errors" in payload) throw new Error("Revisa los datos ingresados.");
    throw new Error("No se pudo completar la solicitud.");
  }
  return (await response.json()) as T;
}

function json(method: string, body?: unknown): RequestInit {
  const csrf = typeof document === "undefined" ? undefined : document.cookie.split("; ").find((cookie) => cookie.startsWith("XSRF-TOKEN="))?.slice("XSRF-TOKEN=".length);
  return {
    method,
    credentials: "include",
    headers: { Accept: "application/json", ...(csrf === undefined ? {} : { "X-XSRF-TOKEN": decodeURIComponent(csrf) }), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  };
}

export async function createProposal(apiBaseUrl: string): Promise<Proposal> {
  return (await request<ApiResponse<Proposal>>(apiBaseUrl + "/api/proposals", json("POST"))).data;
}

export async function getProposal(apiBaseUrl: string, proposalId: string): Promise<Proposal> {
  return (await request<ApiResponse<Proposal>>(apiBaseUrl + "/api/proposals/" + encodeURIComponent(proposalId), { cache: "no-store" })).data;
}

export async function getProposals(apiBaseUrl: string): Promise<Proposal[]> {
  return (await request<ApiResponse<Proposal[]>>(apiBaseUrl + "/api/proposals", { cache: "no-store" })).data;
}

export async function getTaxRates(apiBaseUrl: string): Promise<TaxRate[]> {
  return (await request<ApiResponse<TaxRate[]>>(apiBaseUrl + "/api/tax-rates", { cache: "no-store" })).data;
}

export async function updateProposal(apiBaseUrl: string, proposal: Proposal): Promise<Proposal> {
  const data = {
    title: proposal.title,
    applicant: proposal.applicant,
    email: proposal.email,
    description: proposal.description,
    document_type: proposal.document_type,
    amount_basis: proposal.amount_basis,
    tax_year: proposal.tax_year,
    items: proposal.items.map(({ id, work, hours, hourly_rate }) => ({ id, work, hours, hourly_rate })),
  };
  return (await request<ApiResponse<Proposal>>(apiBaseUrl + "/api/proposals/" + String(proposal.id), json("PATCH", data))).data;
}

export async function addProposalItem(apiBaseUrl: string, proposal: Proposal): Promise<ProposalItem> {
  return (await request<ApiResponse<ProposalItem>>(apiBaseUrl + "/api/proposals/" + String(proposal.id) + "/items", json("POST", {
    work: null, hours: null, hourly_rate: proposal.hourly_rate,
  }))).data;
}

export async function removeProposalItem(apiBaseUrl: string, proposalId: number, itemId: number): Promise<void> {
  const response = await fetch(apiBaseUrl + "/api/proposals/" + String(proposalId) + "/items/" + String(itemId), json("DELETE"));
  if (!response.ok) throw new Error("No se pudo quitar el ítem.");
}

export async function deleteProposal(apiBaseUrl: string, proposalId: number): Promise<void> {
  const response = await fetch(apiBaseUrl + "/api/proposals/" + String(proposalId), json("DELETE"));
  if (!response.ok) throw new Error("No se pudo eliminar la propuesta.");
}

export type AuthUser = { id: number; name: string; email: string };

async function csrfCookie(apiBaseUrl: string): Promise<void> {
  const response = await fetch(apiBaseUrl + "/sanctum/csrf-cookie", { credentials: "include" });
  if (!response.ok) throw new Error("No se pudo iniciar la sesión segura.");
}

export async function getCurrentUser(apiBaseUrl: string): Promise<AuthUser> {
  return (await request<{ data: AuthUser }>(apiBaseUrl + "/api/me", { cache: "no-store" })).data;
}

export async function login(apiBaseUrl: string, email: string, password: string): Promise<AuthUser> {
  await csrfCookie(apiBaseUrl);
  const token = typeof document === "undefined" ? "" : document.cookie.split("; ").find((cookie) => cookie.startsWith("XSRF-TOKEN="))?.slice("XSRF-TOKEN=".length) ?? "";
  return (await request<{ data: AuthUser }>(apiBaseUrl + "/api/login", { method: "POST", credentials: "include", headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(token) }, body: JSON.stringify({ email, password }) })).data;
}

export async function register(apiBaseUrl: string, name: string, email: string, password: string, passwordConfirmation: string): Promise<AuthUser> {
  await csrfCookie(apiBaseUrl);
  const token = typeof document === "undefined" ? "" : document.cookie.split("; ").find((cookie) => cookie.startsWith("XSRF-TOKEN="))?.slice("XSRF-TOKEN=".length) ?? "";
  return (await request<{ data: AuthUser }>(apiBaseUrl + "/api/register", { method: "POST", credentials: "include", headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(token) }, body: JSON.stringify({ name, email, password, password_confirmation: passwordConfirmation }) })).data;
}

export async function logout(apiBaseUrl: string): Promise<void> {
  await csrfCookie(apiBaseUrl);
  const token = typeof document === "undefined" ? "" : document.cookie.split("; ").find((cookie) => cookie.startsWith("XSRF-TOKEN="))?.slice("XSRF-TOKEN=".length) ?? "";
  const response = await fetch(apiBaseUrl + "/api/logout", { method: "POST", credentials: "include", headers: { Accept: "application/json", "X-XSRF-TOKEN": decodeURIComponent(token) } });
  if (!response.ok) throw new Error("No se pudo cerrar la sesión.");
}
