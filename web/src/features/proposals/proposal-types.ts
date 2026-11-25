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
  hourly_rate: number;
  items: ProposalItem[];
};

export type ApiResponse<T> = {
  data: T;
};
