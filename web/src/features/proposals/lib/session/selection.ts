import type { SelectionInput } from "@/types";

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
