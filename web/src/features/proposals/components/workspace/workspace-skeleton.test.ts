import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SessionSkeleton, WorkspaceSkeleton } from "./workspace-skeleton";

const letter = /[A-Za-zÁÉÍÓÚÜáéíóúüÑñ]/;

function visibleText(html: string): string {
  return html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "");
}

describe("skeletons del workspace", () => {
  it("pinta el skeleton del workspace sin texto visible", () => {
    const html = renderToStaticMarkup(createElement(WorkspaceSkeleton));
    expect(html).toContain('data-slot="skeleton"');
    expect(html).toContain('aria-busy="true"');
    expect(visibleText(html)).toBe("");
    expect(letter.test(visibleText(html))).toBe(false);
  });

  it("pinta el skeleton de sesión sin texto visible", () => {
    const html = renderToStaticMarkup(createElement(SessionSkeleton));
    expect(html).toContain('data-slot="skeleton"');
    expect(html).toContain('aria-busy="true"');
    expect(visibleText(html)).toBe("");
    expect(letter.test(visibleText(html))).toBe(false);
  });
});
