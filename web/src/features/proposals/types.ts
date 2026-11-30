import type { TotalsRow } from "@/features/proposals/lib/totals/totals-view";
import type { ProposalDataSource } from "@/features/proposals/api/data-source";
import type {
  WorkspaceBodyState,
  WorkspaceViewState,
} from "@/features/proposals/lib/workspace/workspace-view";
import type { ReactNode } from "react";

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
export type SaveState = "saving" | "saved" | "error";
export type ApiResponse<T> = { data: T };
export type EditableField = "title" | "applicant" | "email" | "description";
export type AmountBasisOption = { value: ProposalAmountBasis; label: string };
export type DocumentTypeOption = { value: ProposalDocumentType; label: string };
export type ItemColumnHandlers = {
  rates: Record<number, string>;
  onItemChange: (itemId: number, updates: Partial<ProposalItem>) => void;
  onRateChange: (itemId: number, value: string) => void;
  onRemove: (item: ProposalItem) => void;
};
export type ProposalDataSheetProps = {
  proposal: Proposal;
  open: boolean;
  onChange: (proposal: Proposal) => void;
  onOpenChange: (open: boolean) => void;
};
export type ProposalDataFieldsProps = {
  proposal: Proposal;
  onChange: (proposal: Proposal) => void;
};
export type ProposalHeaderProps = {
  proposal: Proposal;
  onChange: (proposal: Proposal) => void;
  onDelete: () => void;
};
export type ProposalTitleProps = {
  title: string;
  editing: boolean;
  onChange: (title: string) => void;
  onStartEdit: () => void;
  onFinishEdit: () => void;
};
export type SaveStatusProps = {
  state: SaveState;
  error: string | null;
  onRetry: () => void;
};
export type ProposalItemsTableProps = {
  items: ProposalItem[];
  rates: Record<number, string>;
  onItemChange: (itemId: number, updates: Partial<ProposalItem>) => void;
  onRateChange: (itemId: number, value: string) => void;
  onAdd: () => void;
  onRemove: (item: ProposalItem) => void;
};
export type ProposalSidebarProps = {
  proposals: Proposal[];
  currentProposalId: number | null;
  showLogout: boolean;
  logoutPending: boolean;
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
  onLogout: () => void;
  isCreating?: boolean;
};
export type ProposalSidebarListProps = {
  proposals: Proposal[];
  currentProposalId: number | null;
  onSelect: (proposalId: number) => void;
};
export type ProposalSidebarLogoutProps = {
  logoutPending: boolean;
  onLogout: () => void;
};
export type ProposalTotalsPanelProps = {
  proposal: Proposal;
  rates: TaxRate[];
  onChange: (proposal: Proposal) => void;
};
export type ProposalTotalsControlsProps = {
  proposal: Proposal;
  rates: TaxRate[];
  onAmountBasisChange: (amountBasis: ProposalAmountBasis) => void;
  onDocumentTypeChange: (documentType: ProposalDocumentType) => void;
  onYearChange: (year: number) => void;
};
export type TotalsSummaryProps = { rows: TotalsRow[] };
export type WorkspaceViewProps = {
  view: WorkspaceViewState;
  proposals: Proposal[];
  currentProposalId: number | null;
  selected: Proposal | null;
  source: ProposalDataSource;
  isCreating: boolean;
  showLogout: boolean;
  logoutPending: boolean;
  showLogoutError: boolean;
  emptyTitle: string;
  showCreateError: boolean;
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
  onDeleted: () => void;
  onLogout: () => void;
};
export type WorkspaceBodyProps = Omit<WorkspaceViewProps, "view"> & {
  view: WorkspaceBodyState;
};
export type WorkspaceContentProps = {
  selected: Proposal;
  source: ProposalDataSource;
  onDeleted: () => void;
};
export type WorkspaceHeaderProps = { showLogoutError: boolean };
export type WorkspaceLayoutProps = {
  proposals: Proposal[];
  currentProposalId: number | null;
  isCreating: boolean;
  showLogout: boolean;
  logoutPending: boolean;
  showLogoutError: boolean;
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
  onLogout: () => void;
  children: ReactNode;
};
export type ProposalsWorkspaceProps = { apiBaseUrl: string; trial?: boolean };
