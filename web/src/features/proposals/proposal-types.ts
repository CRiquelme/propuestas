export type ProposalItem = {
  id: number;
  work: string | null;
  hours: number | null;
  hourly_rate: number;
  cost: number;
};
export type Proposal = {
  id: number;
  title: string;
  applicant: string | null;
  email: string | null;
  description: string | null;
  hourly_rate: number;
  document_type: ProposalDocumentType;
  amount_basis: ProposalAmountBasis;
  tax_year: number;
  vat_basis_points: number;
  withholding_basis_points: number;
  totals: InvoiceTotals | ReceiptTotals;
  updated_at: string | null;
  items: ProposalItem[];
};
export type ProposalDocumentType = "invoice" | "receipt";
export type ProposalAmountBasis = "net" | "total" | "gross" | "liquid";
export type InvoiceTotals = { net: number; vat: number; total: number };
export type ReceiptTotals = { gross: number; withholding: number; liquid: number };
export type TaxRate = { year: number; vat_basis_points: number; withholding_basis_points: number };
export type ApiResponse<T> = { data: T };
