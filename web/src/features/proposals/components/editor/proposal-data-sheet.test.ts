import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { TooltipProvider } from "@/components/ui/tooltip";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Proposal } from "@/types";
import { ProposalDataFields } from "./proposal-data-fields";
import { ProposalDataSheet } from "./proposal-data-sheet";

function proposal(): Proposal {
  return {
    id: 1,
    title: "Propuesta de prueba",
    applicant: "Cliente",
    email: "cliente@example.cl",
    description: "Descripción de prueba",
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

function renderWithProvider(child: ReactNode) {
  const providerProps = {} as Parameters<typeof TooltipProvider>[0];
  return renderToStaticMarkup(createElement(TooltipProvider, providerProps, child));
}

function renderSheet(open: boolean) {
  return renderWithProvider(
    createElement(ProposalDataSheet, {
      proposal: proposal(),
      open,
      onChange: vi.fn(),
      onOpenChange: vi.fn(),
    }),
  );
}

function renderFields() {
  return renderToStaticMarkup(
    createElement(ProposalDataFields, { proposal: proposal(), onChange: vi.fn() }),
  );
}

describe("ProposalDataSheet", () => {
  it("expone el botón de datos con nombre accesible en español", () => {
    const html = renderSheet(false);
    expect(html).toContain('aria-label="Datos de la propuesta"');
    expect(html).not.toContain("Mostrar datos de la propuesta");
  });

  it("mantiene la descripción solo para accesibilidad", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/features/proposals/components/editor/proposal-data-sheet.tsx"),
      "utf8",
    );
    expect(source).toContain('SheetDescription className="sr-only"');
    expect(source).toContain("messages.editor.header.dataDescription");
    expect(source).not.toMatch(
      /<SheetDescription>\s*\{messages\.editor\.header\.dataDescription\}/,
    );
  });

  it("pinta el solicitante y el correo en dos columnas desde 1280", () => {
    const html = renderFields();
    expect(html).toContain("xl:grid-cols-2");
    expect(html).toContain('id="applicant"');
    expect(html).toContain('id="email"');
    expect(html).toContain('id="description"');
  });
});
