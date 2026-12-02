import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  WORKSPACE_CONTENT_CONTAINER_CLASS,
  WORKSPACE_EDITOR_HEADER_CLASS,
  WORKSPACE_SAVE_ROW_CLASS,
  WORKSPACE_SIDEBAR_HEADER_CLASS,
  WORKSPACE_SIDEBAR_PROVIDER_CLASS,
  WORKSPACE_TABLE_SHELL_CLASS,
  WORKSPACE_TOTALS_SECTION_CLASS,
} from "@/features/proposals/lib/workspace/workspace-layout-classes";
import { WorkspaceSkeleton } from "./workspace-skeleton";

const letter = /[A-Za-zÁÉÍÓÚÜáéíóúüÑñ]/;

function visibleText(html: string): string {
  return html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "");
}

describe("skeleton del workspace", () => {
  it("pinta el skeleton del workspace sin texto visible", () => {
    const html = renderToStaticMarkup(createElement(WorkspaceSkeleton));
    expect(html).toContain('data-slot="skeleton"');
    expect(html).toContain('aria-busy="true"');
    expect(visibleText(html)).toBe("");
    expect(letter.test(visibleText(html))).toBe(false);
  });

  it("comparte el shell y el contenedor con WorkspaceLayout", () => {
    const html = renderToStaticMarkup(createElement(WorkspaceSkeleton));
    expect(html).toContain(WORKSPACE_SIDEBAR_PROVIDER_CLASS);
    expect(html).toContain(WORKSPACE_CONTENT_CONTAINER_CLASS);
    expect(html).toContain("h-[calc(100svh-var(--trial-banner-height,0px))]");
    expect(html).toContain("min-h-0");
    expect(html).toContain("max-w-6xl");
    expect(html).toContain("px-4 py-6 md:px-8 md:py-11");
    expect(html).toContain("gap-6");
  });

  it("replica la estructura del editor y no usa la card inventada", () => {
    const html = renderToStaticMarkup(createElement(WorkspaceSkeleton));
    expect(html).toContain(WORKSPACE_EDITOR_HEADER_CLASS);
    expect(html).toContain("border-b");
    expect(html).toContain(WORKSPACE_TABLE_SHELL_CLASS);
    expect(html).toContain(WORKSPACE_TOTALS_SECTION_CLASS);
    expect(html).toContain(WORKSPACE_SAVE_ROW_CLASS);
    expect(html).not.toContain("rounded-xl border p-6");
    expect(html).not.toContain("h-24 w-full");
  });

  it("usa el sidebar real con header y filas de menú", () => {
    const html = renderToStaticMarkup(createElement(WorkspaceSkeleton));
    expect(html).toContain('data-slot="sidebar"');
    expect(html).toContain(WORKSPACE_SIDEBAR_HEADER_CLASS);
    expect(html).toContain("md:pt-10");
    expect(html).toContain('data-slot="sidebar-menu-skeleton"');
    expect(html).not.toContain(
      "hidden h-svh w-(--sidebar-width) shrink-0 flex-col border-r bg-sidebar p-4 md:flex",
    );
    expect(html).not.toContain("h-10 w-full");
  });
});
