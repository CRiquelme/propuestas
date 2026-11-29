import { z } from "zod";
import { apiResponseSchema, jsonInit, request, titleTooLongError } from "@/lib/api-request";
import {
  proposalItemSchema,
  proposalListSchema,
  proposalSchema,
  taxRateListSchema,
} from "@/features/proposals/api/schemas/proposals";
import type { Proposal, ProposalItem, TaxRate } from "@/features/proposals/types";

export { TITLE_TOO_LONG_MESSAGE } from "@/lib/api-request";

function validatedRequest<Schema extends z.ZodType>(
  url: string,
  init: RequestInit,
  schema: Schema,
): Promise<z.output<Schema>> {
  return request(url, init, schema, titleTooLongError);
}

export async function createProposal(apiBaseUrl: string): Promise<Proposal> {
  return (
    await validatedRequest(
      apiBaseUrl + "/api/proposals",
      jsonInit("POST"),
      apiResponseSchema(proposalSchema),
    )
  ).data;
}

export async function getProposal(apiBaseUrl: string, proposalId: string): Promise<Proposal> {
  return (
    await validatedRequest(
      apiBaseUrl + "/api/proposals/" + encodeURIComponent(proposalId),
      { cache: "no-store" },
      apiResponseSchema(proposalSchema),
    )
  ).data;
}

export async function getProposals(apiBaseUrl: string): Promise<Proposal[]> {
  return (
    await validatedRequest(
      apiBaseUrl + "/api/proposals",
      { cache: "no-store" },
      apiResponseSchema(proposalListSchema),
    )
  ).data;
}

export async function getTaxRates(apiBaseUrl: string): Promise<TaxRate[]> {
  return (
    await validatedRequest(
      apiBaseUrl + "/api/tax-rates",
      { cache: "no-store" },
      apiResponseSchema(taxRateListSchema),
    )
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
    await validatedRequest(
      apiBaseUrl + "/api/proposals/" + String(proposal.id),
      jsonInit("PATCH", data),
      apiResponseSchema(proposalSchema),
    )
  ).data;
}

export async function addProposalItem(
  apiBaseUrl: string,
  proposal: Proposal,
): Promise<ProposalItem> {
  return (
    await validatedRequest(
      apiBaseUrl + "/api/proposals/" + String(proposal.id) + "/items",
      jsonInit("POST", {
        work: null,
        hours: null,
        hourly_rate: proposal.hourly_rate,
      }),
      apiResponseSchema(proposalItemSchema),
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
