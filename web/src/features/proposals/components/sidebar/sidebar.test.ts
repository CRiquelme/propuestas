import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProposalSidebarTitle } from "./proposal-sidebar-title";

describe("ProposalSidebarTitle", () => {
  it("usa una variante de título del design system", () => {
    const html = renderToStaticMarkup(createElement(ProposalSidebarTitle));
    const quote = String.fromCharCode(34);

    expect(html).toContain("class=" + quote + "font-heading text-lg font-semibold" + quote);
    expect(html).not.toContain("text-sm");
  });
});
