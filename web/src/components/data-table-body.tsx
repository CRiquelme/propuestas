"use client";
import type { DataTableBodyProps } from "@/types";

import type { CSSProperties, JSX } from "react";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";

const cellVariants = cva("", {
  variants: { align: { start: "", end: "text-right" } },
  defaultVariants: { align: "start" },
});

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
        <TableRow key={getRowKey(row)} className="h-[3.25rem]">
          {columns.map((column) => {
            const { id, align, className, width, cell } = column;
            const cellStyle: CSSProperties | undefined =
              width === undefined ? undefined : { width };
            return (
              <TableCell
                key={id}
                className={cn(cellVariants({ align }), className)}
                style={cellStyle}
              >
                {cell(row)}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </TableBody>
  );
}
