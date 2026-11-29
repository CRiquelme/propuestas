"use client";

import { cva } from "class-variance-authority";
import type { JSX } from "react";
import { DataTableBody } from "@/components/data-table-body";
import type { DataTableColumn, DataTableProps } from "@/components/data-table-types";

export type { DataTableColumn, DataTableProps };
import {
  Table,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const cellVariants = cva("", {
  variants: { align: { start: "", end: "text-right" } },
  defaultVariants: { align: "start" },
});

export function DataTable<Row>(props: DataTableProps<Row>): JSX.Element {
  const { columns, rows, getRowKey, footer, emptyMessage } = props;
  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-muted/50">
            {columns.map((column) => (
              <TableHead key={column.id} className={cellVariants({ align: column.align })}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <DataTableBody
          columns={columns}
          rows={rows}
          getRowKey={getRowKey}
          emptyMessage={emptyMessage}
        />
        {footer !== undefined && (
          <TableFooter className="bg-muted/30">
            <TableRow className="hover:bg-muted/30">
              {columns.map((column) => (
                <TableCell key={column.id} className={cellVariants({ align: column.align })}>
                  {footer[column.id]}
                </TableCell>
              ))}
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  );
}
