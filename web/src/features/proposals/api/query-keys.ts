export type QueryScope = "real" | "trial";

export function proposalKeysFor(scope: QueryScope, session: string = scope) {
  const all = scope === "real" ? (["proposals"] as const) : (["trial-proposals", session] as const);
  return {
    all,
    list: () => [...all, "list"] as const,
    detail: (proposalId: number) => [...all, "detail", proposalId] as const,
    taxRates: scope === "real" ? (["tax-rates"] as const) : (["trial-tax-rates", session] as const),
  };
}

export type ProposalKeys = ReturnType<typeof proposalKeysFor>;

export const proposalKeys = proposalKeysFor("real");
