import { TooltipProvider } from "@/components/ui/tooltip";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Proposal } from "@/features/proposals/types";
import { ProposalHeader } from "./proposal-header";

function proposal(): Proposal {
  return {
    id: 1,
    title: "Propuesta de prueba",
    applicant: null,
    email: null,
    description: null,
    hourly_rate: 20_000,
    document_type: "invoice",
    amount_basis: "net",
    tax_year: 2026,
    vat_basis_points: 1_900,
    withholding_basis_points: 1_525,
    totals: { net: 0, vat: 0, total: 0 },
    updated_at: null,
    items: [],
  };
}

function render() {
  const child = createElement(ProposalHeader, {
    proposal: proposal(),
    onChange: vi.fn(),
    onDelete: vi.fn(),
  });
  const providerProps = {} as Parameters<typeof TooltipProvider>[0];
  return renderToStaticMarkup(createElement(TooltipProvider, providerProps, child));
}

describe("ProposalHeader", () => {
  it("integra el título inline, los datos y el borrado sin campo duplicado", () => {
    const html = render();
    expect(html).toContain("<h1");
    expect(html).not.toContain("<h2");
    expect(html).toContain("Propuesta de prueba");
    expect(html).toContain('aria-label="Editar título"');
    expect(html).toContain('aria-label="Datos de la propuesta"');
    expect(html).toContain("Eliminar propuesta");
    expect(html).not.toContain('id="proposal-title"');
    expect(html).not.toContain("Mostrar datos de la propuesta");
  });
});
