import { jsonInit, request, titleTooLongError } from "@/lib/api-request";
import type { ApiResponse, Proposal, ProposalItem, TaxRate } from "@/features/proposals/types";

export { TITLE_TOO_LONG_MESSAGE } from "@/lib/api-request";

function proposalRequest<T>(url: string, init: RequestInit): Promise<T> {
  return request<T>(url, init, titleTooLongError);
}

export async function createProposal(apiBaseUrl: string): Promise<Proposal> {
  return (
    await proposalRequest<ApiResponse<Proposal>>(apiBaseUrl + "/api/proposals", jsonInit("POST"))
  ).data;
}

export async function getProposal(apiBaseUrl: string, proposalId: string): Promise<Proposal> {
  return (
    await proposalRequest<ApiResponse<Proposal>>(
      apiBaseUrl + "/api/proposals/" + encodeURIComponent(proposalId),
      { cache: "no-store" },
    )
  ).data;
}

export async function getProposals(apiBaseUrl: string): Promise<Proposal[]> {
  return (
    await proposalRequest<ApiResponse<Proposal[]>>(apiBaseUrl + "/api/proposals", {
      cache: "no-store",
    })
  ).data;
}

export async function getTaxRates(apiBaseUrl: string): Promise<TaxRate[]> {
  return (
    await proposalRequest<ApiResponse<TaxRate[]>>(apiBaseUrl + "/api/tax-rates", {
      cache: "no-store",
    })
  ).data;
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
    items: proposal.items.map(({ id, work, hours, hourly_rate }) => ({
      id,
      work,
      hours,
      hourly_rate,
    })),
  };
  return (
    await proposalRequest<ApiResponse<Proposal>>(
      apiBaseUrl + "/api/proposals/" + String(proposal.id),
      jsonInit("PATCH", data),
    )
  ).data;
}

export async function addProposalItem(
  apiBaseUrl: string,
  proposal: Proposal,
): Promise<ProposalItem> {
  return (
    await proposalRequest<ApiResponse<ProposalItem>>(
      apiBaseUrl + "/api/proposals/" + String(proposal.id) + "/items",
      jsonInit("POST", {
        work: null,
        hours: null,
        hourly_rate: proposal.hourly_rate,
      }),
    )
  ).data;
}

export async function removeProposalItem(
  apiBaseUrl: string,
  proposalId: number,
  itemId: number,
): Promise<void> {
  const response = await fetch(
    apiBaseUrl + "/api/proposals/" + String(proposalId) + "/items/" + String(itemId),
    jsonInit("DELETE"),
  );
  if (!response.ok) throw new Error("No se pudo quitar el ítem.");
}

export async function deleteProposal(apiBaseUrl: string, proposalId: number): Promise<void> {
  const response = await fetch(
    apiBaseUrl + "/api/proposals/" + String(proposalId),
    jsonInit("DELETE"),
  );
  if (!response.ok) throw new Error("No se pudo eliminar la propuesta.");
}
