import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/types";

type Row = { id: number; work: string; hours: string };

const columns: DataTableColumn<Row>[] = [
  { id: "work", header: "Trabajo", cell: (row) => row.work },
  { id: "hours", header: "Horas", cell: (row) => row.hours },
  { id: "remove", header: "Quitar", cell: (row) => "Quitar " + String(row.id) },
];

const rows: Row[] = [
  { id: 7, work: "Diseño", hours: "3" },
  { id: 8, work: "Código", hours: "5" },
];

function getRowKey(row: Row): number {
  return row.id;
}
const RowDataTable = DataTable<Row>;

function cellsWithText(html: string, text: string): string[] {
  const pattern = new RegExp("<t(?:h|d)[^>]*>[^<]*</t(?:h|d)>", "g");
  return Array.from(html.matchAll(pattern))
    .map((match) => match[0])
    .filter((tag) => tag.includes(text));
}

describe("DataTable", () => {
  it("renderiza los encabezados en orden", () => {
    const html = renderToStaticMarkup(createElement(RowDataTable, { columns, rows, getRowKey }));
    const headers = Array.from(html.matchAll(new RegExp("<th[^>]*>([^<]*)</th>", "g"))).map(
      (match) => match[1] ?? "",
    );
    expect(headers).toEqual(["Trabajo", "Horas", "Quitar"]);
  });

  it("renderiza una fila por elemento usando getRowKey", () => {
    const keys: number[] = [];
    const html = renderToStaticMarkup(
      createElement(RowDataTable, {
        columns,
        rows,
        getRowKey: (row: Row) => {
          keys.push(row.id);
          return row.id;
        },
      }),
    );
    const body = html.slice(html.indexOf("<tbody"), html.indexOf("</tbody>"));
    expect(keys).toEqual([7, 8]);
    expect(Array.from(body.matchAll(new RegExp("<tr", "g")))).toHaveLength(2);
    expect(cellsWithText(body, "Diseño")).toHaveLength(1);
    expect(cellsWithText(body, "Código")).toHaveLength(1);
  });

  it("renderiza las celdas con la función cell de cada columna", () => {
    const html = renderToStaticMarkup(createElement(RowDataTable, { columns, rows, getRowKey }));
    expect(cellsWithText(html, "3")).toHaveLength(1);
    expect(cellsWithText(html, "5")).toHaveLength(1);
    expect(cellsWithText(html, "Quitar 7")).toHaveLength(1);
    expect(cellsWithText(html, "Quitar 8")).toHaveLength(1);
  });

  it("aplica align end a encabezado, celdas y pie", () => {
    const aligned: DataTableColumn<Row>[] = [
      { id: "work", header: "Trabajo", cell: (row) => row.work },
      { id: "hours", header: "Horas", cell: (row) => row.hours, align: "end" },
    ];
    const html = renderToStaticMarkup(
      createElement(RowDataTable, {
        columns: aligned,
        rows,
        getRowKey,
        footer: { work: "Total de ítems", hours: "8" },
      }),
    );
    expect(cellsWithText(html, "Horas")[0]).toContain("text-right");
    expect(cellsWithText(html, "3")[0]).toContain("text-right");
    expect(cellsWithText(html, "5")[0]).toContain("text-right");
    expect(cellsWithText(html, "8")[0]).toContain("text-right");
    expect(cellsWithText(html, "Trabajo")[0]).not.toContain("text-right");
  });

  it("renderiza el pie por id de columna", () => {
    const html = renderToStaticMarkup(
      createElement(RowDataTable, {
        columns,
        rows,
        getRowKey,
        footer: { work: "Total de ítems", hours: "8" },
      }),
    );
    const footer = html.slice(html.indexOf("<tfoot"), html.indexOf("</tfoot>") + "</tfoot>".length);
    expect(footer).toContain("Total de ítems");
    expect(footer).toContain(">8</td>");
    expect(footer).not.toContain(">Quitar</td>");
  });

  it("renderiza emptyMessage con colSpan cuando no hay filas", () => {
    const html = renderToStaticMarkup(
      createElement(RowDataTable, {
        columns,
        rows: [],
        getRowKey,
        emptyMessage: "Sin ítems",
      }),
    );
    expect(Array.from(html.matchAll(new RegExp("<tr", "g")))).toHaveLength(2);
    const quote = String.fromCharCode(34);
    expect(html).toContain("colSpan=" + quote + "3" + quote);
    expect(cellsWithText(html, "Sin ítems")).toHaveLength(1);
  });

  it("usa fondo opaco y z-index en header/footer sticky con maxBodyRows", () => {
    const manyRows: Row[] = [1, 2, 3, 4].map((id) => ({
      id,
      work: "Trabajo " + String(id),
      hours: String(id),
    }));
    const html = renderToStaticMarkup(
      createElement(RowDataTable, {
        columns,
        rows: manyRows,
        getRowKey,
        maxBodyRows: 4,
        footer: { work: "Total de ítems", hours: "10" },
      }),
    );
    const header = html.slice(html.indexOf("<thead"), html.indexOf("</thead>") + "</thead>".length);
    const footer = html.slice(html.indexOf("<tfoot"), html.indexOf("</tfoot>") + "</tfoot>".length);
    expect(header).toContain("sticky");
    expect(header).toContain("top-0");
    expect(header).toContain("z-20");
    expect(footer).toContain("sticky");
    expect(footer).toContain("bottom-0");
    expect(footer).toContain("z-10");
    const headerRowClass = header.match(/<tr[^>]*class="([^"]*)"/)?.[1] ?? "";
    expect(headerRowClass.split(" ").includes("bg-muted")).toBe(true);
    expect(headerRowClass).toContain("hover:bg-muted");
    expect(headerRowClass).not.toMatch(/bg-muted\/\d+/);
    expect(headerRowClass).not.toContain("/95");
    const footerRowClass = footer.match(/<tr[^>]*class="([^"]*)"/)?.[1] ?? "";
    expect(footerRowClass.split(" ").includes("bg-muted")).toBe(true);
    expect(footerRowClass).toContain("hover:bg-muted");
    expect(footerRowClass).not.toMatch(/bg-muted\/\d+/);
    expect(footerRowClass).not.toContain("/95");
    const footerClass = footer.match(/<tfoot[^>]*class="([^"]*)"/)?.[1] ?? "";
    expect(footerClass.split(" ").includes("bg-muted")).toBe(true);
    expect(footerClass).not.toMatch(/bg-muted\/\d+/);
    const opaqueHeads = Array.from(header.matchAll(/<th\s[^>]*class="([^"]*)"/g)).map(
      (m) => m[1] ?? "",
    );
    expect(opaqueHeads.length).toBeGreaterThan(0);
    for (const className of opaqueHeads) {
      expect(className.split(" ").includes("bg-muted")).toBe(true);
      expect(className).not.toMatch(/bg-muted\/\d+/);
    }
    const opaqueCells = Array.from(footer.matchAll(/<td\s[^>]*class="([^"]*)"/g)).map(
      (m) => m[1] ?? "",
    );
    expect(opaqueCells.length).toBeGreaterThan(0);
    for (const className of opaqueCells) {
      expect(className.split(" ").includes("bg-muted")).toBe(true);
      expect(className).not.toMatch(/bg-muted\/\d+/);
    }
  });
});
