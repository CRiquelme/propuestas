"use client";

import { cva } from "class-variance-authority";
import type { JSX, ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const cellVariants = cva("", {
  variants: {
    align: {
      start: "",
      end: "text-right",
    },
  },
  defaultVariants: { align: "start" },
});

export type DataTableColumn<Row> = {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  align?: "start" | "end";
};

export type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string | number;
  footer?: Partial<Record<string, ReactNode>>;
  emptyMessage?: ReactNode;
};

type DataTableBodyProps<Row> = Pick<
  DataTableProps<Row>,
  "columns" | "rows" | "getRowKey" | "emptyMessage"
>;

function DataTableBody<Row>({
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
