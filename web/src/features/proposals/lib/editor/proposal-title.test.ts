import { commonCopy } from "@/shared/copy/copy";
import { describe, expect, it } from "vitest";
import { proposalTitle } from "./proposal-title";

describe("proposalTitle", () => {
  it("conserva un título escrito", () => {
    expect(proposalTitle("Propuesta de diseño")).toBe("Propuesta de diseño");
  });

  it("usa el texto común cuando el título está vacío", () => {
    expect(proposalTitle("")).toBe(commonCopy.newProposal);
  });
});
