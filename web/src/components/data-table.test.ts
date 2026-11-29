import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/components/data-table-types";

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
});
