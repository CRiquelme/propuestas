import { createElement, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProposalItemsTable } from "@/features/proposals/components/items/items-table";
import { buildItemColumns } from "@/features/proposals/components/items/items-table-columns";
import { messages } from "@/i18n/es";
import { formatCurrency } from "@/shared/format/format";
import type { ProposalItem } from "@/types";

const baseItem: ProposalItem = {
  id: 1,
  work: "Trabajo 1",
  hours: 1,
  hourly_rate: 20_000,
  cost: 20_000,
};

function renderWithProvider(child: ReactNode): string {
  const providerProps = {} as Parameters<typeof TooltipProvider>[0];
  return renderToStaticMarkup(createElement(TooltipProvider, providerProps, child));
}

describe("UX tabla de ítems", () => {
  it("usa icono de quitar sin el texto visible Quitar ítem", () => {
    const columns = buildItemColumns({
      rates: {},
      onItemChange: vi.fn(),
      onRateChange: vi.fn(),
      onRemove: vi.fn(),
    });
    const remove = columns.find((column) => column.id === "remove");
    expect(remove).toBeDefined();
    const html = renderWithProvider(
      createElement(Fragment, null, remove?.cell({ ...baseItem, work: "Trabajo 1" })),
    );
    expect(html).not.toContain(`>${messages.proposals.items.remove}<`);
    expect(html).toContain('data-size="icon"');
    expect(html).toContain(`aria-label="${messages.proposals.items.removeLabel("Trabajo 1")}"`);
    expect(html).not.toContain("title=");
    expect(html).toContain(messages.proposals.items.removeLabel("Trabajo 1"));
  });

  it("enmascara el input de valor hora y fija anchos estables", () => {
    const columns = buildItemColumns({
      rates: {},
      onItemChange: vi.fn(),
      onRateChange: vi.fn(),
      onRemove: vi.fn(),
    });
    const rate = columns.find((column) => column.id === "rate");
    const cost = columns.find((column) => column.id === "cost");
    const hours = columns.find((column) => column.id === "hours");
    expect(rate?.width).toBe("9rem");
    expect(cost?.width).toBe("9rem");
    expect(hours?.width).toBe("6.5rem");
    expect(cost?.className).toContain("overflow-hidden");
    const rateHtml = renderToStaticMarkup(createElement(Fragment, null, rate?.cell(baseItem)));
    expect(rateHtml).toContain(formatCurrency(20_000));
    expect(rateHtml).not.toContain('type="number"');
    expect(rateHtml).toContain("tabular-nums");
  });

  it("deshabilita Añadir ítem cuando hay un vacío y habilita si no", () => {
    const emptyHtml = renderWithProvider(
      createElement(ProposalItemsTable, {
        items: [{ ...baseItem, work: null, hours: null, cost: 0 }],
        rates: {},
        onItemChange: vi.fn(),
        onRateChange: vi.fn(),
        onAdd: vi.fn(),
        onRemove: vi.fn(),
      }),
    );
    expect(emptyHtml).toContain("disabled");
    expect(emptyHtml).toContain(messages.proposals.items.addDisabled);

    const readyHtml = renderWithProvider(
      createElement(ProposalItemsTable, {
        items: [baseItem],
        rates: {},
        onItemChange: vi.fn(),
        onRateChange: vi.fn(),
        onAdd: vi.fn(),
        onRemove: vi.fn(),
      }),
    );
    expect(readyHtml).not.toContain(messages.proposals.items.addDisabled);
  });

  it("limita el cuerpo a 4 filas visibles y deja el total en el pie", () => {
    const items: ProposalItem[] = [1, 2, 3, 4, 5].map((id) => ({
      id,
      work: `Trabajo ${String(id)}`,
      hours: id,
      hourly_rate: 20_000,
      cost: id * 20_000,
    }));
    const html = renderWithProvider(
      createElement(ProposalItemsTable, {
        items,
        rates: {},
        onItemChange: vi.fn(),
        onRateChange: vi.fn(),
        onAdd: vi.fn(),
        onRemove: vi.fn(),
      }),
    );
    expect(html).toContain('data-max-body-rows="4"');
    expect(html).toContain("table-fixed");
    expect(html).toContain(messages.proposals.items.total);
    expect(html).toContain("overflow-auto");
  });
});
