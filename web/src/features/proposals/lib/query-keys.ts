export const proposalKeys = {
  all: ["proposals"] as const,
  list: () => [...proposalKeys.all, "list"] as const,
  detail: (proposalId: number) => [...proposalKeys.all, "detail", proposalId] as const,
  taxRates: ["tax-rates"] as const,
};
