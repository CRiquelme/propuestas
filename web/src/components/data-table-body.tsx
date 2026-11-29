"use client";

import type { JSX } from "react";
import { cva } from "class-variance-authority";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import type { DataTableProps } from "@/components/data-table-types";

const cellVariants = cva("", {
  variants: { align: { start: "", end: "text-right" } },
  defaultVariants: { align: "start" },
});

type DataTableBodyProps<Row> = Pick<
  DataTableProps<Row>,
  "columns" | "rows" | "getRowKey" | "emptyMessage"
>;

export function DataTableBody<Row>({
  columns,
  rows,
  getRowKey,
  emptyMessage,
}: DataTableBodyProps<Row>): JSX.Element {
  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow>
          <TableCell colSpan={columns.length}>{emptyMessage}</TableCell>
        </TableRow>
      </TableBody>
    );
  }

  return (
    <TableBody>
      {rows.map((row) => (
        <TableRow key={getRowKey(row)}>
          {columns.map((column) => (
            <TableCell key={column.id} className={cellVariants({ align: column.align })}>
              {column.cell(row)}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  );
}
