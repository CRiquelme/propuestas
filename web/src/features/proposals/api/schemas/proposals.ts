import { z } from "zod";

export const proposalItemSchema = z.object({
  id: z.number().int(),
  work: z.string().nullable(),
  hours: z.number().nullable(),
  hourly_rate: z.number(),
  cost: z.number(),
});

const invoiceTotalsSchema = z.object({
  net: z.number(),
  vat: z.number(),
  total: z.number(),
});

const receiptTotalsSchema = z.object({
  gross: z.number(),
  withholding: z.number(),
  liquid: z.number(),
});

export const proposalSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  applicant: z.string().nullable(),
  email: z.string().nullable(),
  description: z.string().nullable(),
  hourly_rate: z.number(),
  document_type: z.enum(["invoice", "receipt"]),
  amount_basis: z.enum(["net", "total", "gross", "liquid"]),
  tax_year: z.number().int(),
  vat_basis_points: z.number().int(),
  withholding_basis_points: z.number().int(),
  totals: z.union([invoiceTotalsSchema, receiptTotalsSchema]),
  updated_at: z.string().nullable(),
  items: z.array(proposalItemSchema),
});

export const proposalListSchema = z.array(proposalSchema);

export const taxRateSchema = z.object({
  year: z.number().int(),
  vat_basis_points: z.number().int(),
  withholding_basis_points: z.number().int(),
});

export const taxRateListSchema = z.array(taxRateSchema);
