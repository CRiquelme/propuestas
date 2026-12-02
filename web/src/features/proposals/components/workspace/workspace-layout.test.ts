import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  WORKSPACE_CONTENT_CONTAINER_CLASS,
  WORKSPACE_SIDEBAR_PROVIDER_CLASS,
} from "@/features/proposals/lib/workspace/workspace-layout-classes";
import type { WorkspaceLayoutProps } from "@/types";
import { WorkspaceLayout } from "./workspace-layout";

describe("WorkspaceLayout", () => {
  it("fija el viewport sin scroll de body y contiene el overscroll del contenido", () => {
    const props = {
      proposals: [],
      currentProposalId: null,
      isCreating: false,
      showLogout: false,
      logoutPending: false,
      showLogoutError: false,
      onSelect: () => undefined,
      onCreate: () => undefined,
      onLogout: () => undefined,
    } satisfies Omit<WorkspaceLayoutProps, "children">;
    const layout = createElement(
      WorkspaceLayout,
      props as unknown as WorkspaceLayoutProps,
      createElement("div", { "data-testid": "layout-child" }),
    );
    const html = renderToStaticMarkup(createElement(TooltipProvider, null, layout));
    const quote = String.fromCharCode(34);

    expect(html).toContain(WORKSPACE_SIDEBAR_PROVIDER_CLASS);
    expect(html).toContain(WORKSPACE_CONTENT_CONTAINER_CLASS);
    expect(html).toContain("h-[calc(100svh-var(--trial-banner-height,0px))]");
    expect(html).toContain("min-h-0");
    expect(html).toContain("overflow-hidden");
    expect(html).toContain("overscroll-contain");
    expect(html).toContain("data-slot=" + quote + "sidebar" + quote);
    expect(html).toContain("data-testid=" + quote + "layout-child" + quote);
  });
});
