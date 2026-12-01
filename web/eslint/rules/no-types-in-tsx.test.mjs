import { describe, expect, it } from "vitest";
import { noTypesOutsideCentralSyntax } from "./no-types-outside-central.mjs";

describe("no-types-in-tsx reemplazada", () => {
  it("queda cubierta por no-types-outside-central", () => {
    expect(noTypesOutsideCentralSyntax.map((entry) => entry.selector)).toEqual([
      "TSTypeAliasDeclaration",
      "TSInterfaceDeclaration",
    ]);
  });
});
