import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProposalSidebar } from "./sidebar";

describe("ProposalSidebar", () => {
  it("usa la variante de título del design system para el nombre de la app", () => {
    const sidebar = createElement(ProposalSidebar, {
      proposals: [],
      currentProposalId: null,
      showLogout: false,
      logoutPending: false,
      onSelect: () => {},
      onCreate: () => {},
      onLogout: () => {},
    });
    const tree = createElement(
      SidebarProvider,
      null,
      createElement(TooltipProvider, null, sidebar),
    );
    const html = renderToStaticMarkup(tree);
    const headingClass = html.match(/<p class="([^"]*)">[^<]*<\/p>/)?.[1] ?? "";

    expect(headingClass).toContain("font-heading text-lg font-semibold");
    expect(headingClass).not.toContain("text-sm");
  });

  it("sincroniza el título con overflow y transición al colapsar", () => {
    const sidebar = createElement(ProposalSidebar, {
      proposals: [],
      currentProposalId: null,
      showLogout: false,
      logoutPending: false,
      onSelect: () => {},
      onCreate: () => {},
      onLogout: () => {},
    });
    const tree = createElement(
      SidebarProvider,
      null,
      createElement(TooltipProvider, null, sidebar),
    );
    const html = renderToStaticMarkup(tree);
    expect(html).toContain("overflow-hidden");
    expect(html).toContain("whitespace-nowrap");
    expect(html).toContain("duration-200");
    expect(html).toContain("group-data-[collapsible=icon]:opacity-0");
    expect(html).not.toContain("group-data-[collapsible=icon]:hidden");
  });

  it("centra el trigger y anula padding residual al colapsar", () => {
    const sidebar = createElement(ProposalSidebar, {
      proposals: [],
      currentProposalId: null,
      showLogout: false,
      logoutPending: false,
      onSelect: () => {},
      onCreate: () => {},
      onLogout: () => {},
    });
    const tree = createElement(
      SidebarProvider,
      { defaultOpen: false },
      createElement(TooltipProvider, null, sidebar),
    );
    const html = renderToStaticMarkup(tree);
    expect(html).toContain('data-state="collapsed"');
    expect(html).toContain("group-data-[collapsible=icon]:px-0");
    expect(html).toContain("group-data-[collapsible=icon]:items-center");
    expect(html).toContain("group-data-[collapsible=icon]:justify-center");
    expect(html).toContain("group-data-[collapsible=icon]:flex-col");
    expect(html).toContain("group-data-[collapsible=icon]:pl-0");
    expect(html).toContain("group-data-[collapsible=icon]:max-w-0");
    expect(html).toContain('data-sidebar="trigger"');
  });
});
