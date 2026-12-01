import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/es";
import { addItemButtonTitle, VISIBLE_ITEM_ROWS } from "./items-table-view";

describe("items-table-view", () => {
  it("expone el tope de filas visibles", () => {
    expect(VISIBLE_ITEM_ROWS).toBe(4);
  });

  it("solo pone title de ayuda cuando no se puede añadir", () => {
    expect(addItemButtonTitle(true)).toBeUndefined();
    expect(addItemButtonTitle(false)).toBe(messages.proposals.items.addDisabled);
  });
});
