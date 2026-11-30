import type { PendingOpenRequest } from "@/shared/http/pending-open-cookie";

type SelectionInput = {
  trial: boolean;
  overrideId: number | null | undefined;
  pendingRequest: PendingOpenRequest | null;
  rememberedId: number | null;
};

export function resolveSelectedId({
  trial,
  overrideId,
  pendingRequest,
  rememberedId,
}: SelectionInput): number | null {
  const requestedId = trial
    ? overrideId
    : overrideId !== undefined
      ? overrideId
      : pendingRequest === null
        ? undefined
        : pendingRequest.kind === "id"
          ? pendingRequest.id
          : null;
  return requestedId === undefined ? rememberedId : requestedId;
}
