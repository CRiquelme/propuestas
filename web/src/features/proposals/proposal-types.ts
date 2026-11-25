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
  updated_at: string | null;
  items: ProposalItem[];
};
export type ApiResponse<T> = { data: T };