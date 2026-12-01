import { messages } from "@/i18n/es";

export const VISIBLE_ITEM_ROWS = 4;

export function addItemButtonTitle(canAdd: boolean): string | undefined {
  if (canAdd) return undefined;
  return messages.proposals.items.addDisabled;
}
