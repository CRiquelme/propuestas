import type { ChangeEvent, ComponentType, FunctionComponent, ReactNode } from "react";
import { z } from "zod";
import {
  authUserSchema,
  loginFormSchema,
  registerFormSchema,
} from "@/features/auth/api/schemas/auth";
import { proposalDataFieldsSchema } from "@/features/proposals/api/schemas/proposal-data";

/* -------------------------------------------------------------------------- */
/* Auth                                                                        */
/* -------------------------------------------------------------------------- */

export type AuthUser = z.infer<typeof authUserSchema>;

export type AuthMode = "login" | "register";

export type AuthCopy = {
  title: string;
  submitLabel: string;
  pendingLabel: string;
  passwordAutoComplete: "current-password" | "new-password";
  alternativePrompt: string;
  alternativeLabel: string;
  alternativeHref: "/login" | "/register";
  showRegisterFields: boolean;
};

export type AuthFormCopy = Record<AuthMode, AuthCopy> & {
  fields: {
    name: string;
    password: string;
    passwordConfirmation: string;
  };
  tryWithoutAccount: string;
  genericError: string;
};

/* -------------------------------------------------------------------------- */
/* Proposals                                                                   */
/* -------------------------------------------------------------------------- */

export type ProposalItem = {
  id: number;
  work: string | null;
  hours: number | null;
  hourly_rate: number;
  cost: number;
};

export type ProposalDocumentType = "invoice" | "receipt";
export type ProposalAmountBasis = "net" | "total" | "gross" | "liquid";
export type InvoiceTotals = { net: number; vat: number; total: number };
export type ReceiptTotals = { gross: number; withholding: number; liquid: number };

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

export type TaxRate = {
  year: number;
  vat_basis_points: number;
  withholding_basis_points: number;
};

export type SaveState = "saving" | "saved" | "error";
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

export type TotalsRow = { label: string; value: string };
export type TotalsSummaryProps = { rows: TotalsRow[] };

export type WorkspaceViewState = "loading" | "empty" | "ready";
export type WorkspaceBodyState = Exclude<WorkspaceViewState, "loading">;

export type ProposalDataSource = {
  scope: QueryScope;
  keys: ProposalKeys;
  list: () => Promise<Proposal[]>;
  get: (proposalId: number) => Promise<Proposal>;
  create: () => Promise<Proposal>;
  update: (proposal: Proposal) => Promise<Proposal>;
  addItem: (proposal: Proposal) => Promise<ProposalItem>;
  removeItem: (proposalId: number, itemId: number) => Promise<void>;
  remove: (proposalId: number) => Promise<void>;
  taxRates: () => Promise<TaxRate[]>;
  currentUser: () => Promise<AuthUser>;
  logout: () => Promise<void>;
};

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
export type WorkspaceEmptyProps = { title: string; showCreateError: boolean };

export type ProposalEditorProps = {
  initialProposal: Proposal;
  source: ProposalDataSource;
  onDeleted: () => void;
};

export type ProposalSidebarParams = {
  onSelect: (proposalId: number) => void;
  onCreate: () => void;
};

export type WorkspaceActionDeps = {
  source: ProposalDataSource;
  trial: boolean;
  userId: number | undefined;
  proposals: Proposal[];
  selected: Proposal | null;
  authLoading: boolean;
  clearOverride: () => void;
  selectOverride: (proposalId: number) => void;
};

export type ProposalHeaderState = {
  editingTitle: boolean;
  dataOpen: boolean;
};

export type ProposalHeaderAction =
  { type: "startTitleEdit" } | { type: "finishTitleEdit" } | { type: "setDataOpen"; open: boolean };

export type SaveStatusInfo = {
  label: string;
  tone: "ok" | "busy" | "error";
  canRetry: boolean;
};

export type ItemCostInput = Pick<ProposalItem, "work" | "hours" | "hourly_rate">;
export type InputChangeEvent = ChangeEvent<HTMLInputElement>;

export type SelectionInput = {
  trial: boolean;
  overrideId: number | null | undefined;
  pendingRequest: PendingOpenRequest | null;
  rememberedId: number | null;
};

export type PendingSave = { proposal: Proposal; revision: number };

export type ProposalCalculationInput = {
  documentType: ProposalDocumentType;
  amountBasis: ProposalAmountBasis;
  enteredAmount: number;
  taxYear: number;
};

export type SaveControllerDeps = {
  save: (proposal: Proposal) => Promise<Proposal>;
  onSaved: (saved: Proposal) => void;
};

export type EditorStore = {
  proposal: Proposal;
  rateDrafts: Record<number, string>;
  revision: number;
  saveState: SaveState;
  errorMessage: string | null;
  loadedKey: string | null;
  load: (proposal: Proposal, loadedKey?: string) => void;
  edit: (next: Proposal) => void;
  updateItem: (itemId: number, updates: Partial<ProposalItem>) => void;
  setRateDraft: (itemId: number, value: string) => void;
  markSaving: () => void;
  markSaved: (saved: Proposal, savedRevision: number) => void;
  markError: (message: string, failedRevision?: number) => void;
};

export type SelectionStore = {
  overrideId: number | null | undefined;
  select: (id: number) => void;
  clear: () => void;
  reset: () => void;
};

/* -------------------------------------------------------------------------- */
/* Items / Table / UI                                                          */
/* -------------------------------------------------------------------------- */

export type DataTableColumn<Row> = {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  align?: "start" | "end";
  className?: string;
  width?: string;
};

export type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string | number;
  footer?: Partial<Record<string, ReactNode>>;
  emptyMessage?: ReactNode;
  tableClassName?: string;
  maxBodyRows?: number;
};

export type DataTableBodyProps<Row> = Pick<
  DataTableProps<Row>,
  "columns" | "rows" | "getRowKey" | "emptyMessage"
>;

export type ConfirmDialogProps = {
  trigger: ReactNode;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: "default" | "destructive";
  onConfirm: () => void;
};

export type AuthBlurRelated = {
  nodeType?: number;
  closest?: (selector: string) => { type?: string } | null;
};

export type FormFieldControlProps = {
  invalid: boolean;
  describedBy?: string;
};

export type FormFieldProps = {
  id: string;
  label: string;
  hideLabel?: boolean;
  required?: boolean;
  error?: string | null;
  children: ReactNode | ((control: FormFieldControlProps) => ReactNode);
};

export type SelectFieldOption = {
  value: string | number;
  label: string | number;
};

export type SelectFieldProps = {
  id: string;
  label: string;
  hideLabel?: boolean;
  error?: string | null;
  value: string | number;
  onValueChange: (value: string) => void;
  options: readonly SelectFieldOption[];
  ariaInvalid?: boolean;
  disabled?: boolean;
};

export type TextVariant =
  "body" | "title" | "heading" | "section" | "strong" | "muted" | "value" | "error";
export type TextElement = "p" | "span" | "h1" | "h2" | "h3" | "h4" | "dt" | "dd";

export type TextProps = {
  as?: TextElement;
  variant?: TextVariant;
  id?: string;
  children: ReactNode;
  "aria-hidden"?: boolean | "true" | "false";
};

export type ViewComponent<State extends string, Props extends object> = Props extends {
  view: unknown;
}
  ? FunctionComponent<Omit<Props, "view"> & { view: Props["view"] & State }>
  : ComponentType<Props>;

export type ViewMap<State extends string, Props extends object> = {
  [S in State]: ViewComponent<S, Props>;
};

export type StateViewProps<State extends string, Props extends object> = {
  state: State;
  views: ViewMap<State, Props>;
  props: Props;
};

export type NativeSelectProps = Omit<import("react").ComponentProps<"select">, "size"> & {
  size?: "sm" | "default";
};

export type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

/* -------------------------------------------------------------------------- */
/* API                                                                         */
/* -------------------------------------------------------------------------- */

export type QueryScope = "real" | "trial";

export type ProposalKeys = {
  all: readonly string[];
  list: () => readonly (string | number)[];
  detail: (proposalId: number) => readonly (string | number)[];
  taxRates: readonly string[];
};

export type ErrorMessageFor = (status: number, payload: unknown) => string | undefined;

export type OriginName = "WEB_ORIGIN" | "E2E_ORIGIN" | "API_ORIGIN" | "API_INTERNAL_ORIGIN";

export type PendingOpenRequest = { kind: "id"; id: number } | { kind: "invalid" };

export type RgbLinear = readonly [number, number, number];

export type FieldErrors = Record<string, string>;
export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type ProposalDataFieldsValues = z.infer<typeof proposalDataFieldsSchema>;
export type AuthFieldName = "name" | "email" | "password" | "password_confirmation";
export type AuthPayload = LoginFormValues | RegisterFormValues;
export type ProposalDataField = "applicant" | "email" | "description";
export type ProposalDataFieldsDraft = Record<ProposalDataField, string>;
