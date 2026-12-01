"use client";
import type { DataTableProps } from "@/types";

import { cva } from "class-variance-authority";
import type { CSSProperties, JSX } from "react";
import { cn } from "cn";
import { DataTableBody } from "@/components/data-table-body";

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

const shellVariants = cva("rounded-md border", {
  variants: {
    body: {
      constrained: "overflow-auto",
      free: "overflow-x-auto",
    },
  },
  defaultVariants: { body: "free" },
});

const headerVariants = cva("bg-muted/50", {
  variants: {
    pin: {
      sticky: "sticky top-0 z-10",
      static: "",
    },
  },
  defaultVariants: { pin: "static" },
});

const footerVariants = cva("bg-muted/30", {
  variants: {
    pin: {
      sticky: "sticky bottom-0 z-10",
      static: "",
    },
  },
  defaultVariants: { pin: "static" },
});

const ROW_HEIGHT = "3.25rem";
const HEADER_HEIGHT = "2.5rem";
const FOOTER_HEIGHT = "2.75rem";

export function DataTable<Row>(props: DataTableProps<Row>): JSX.Element {
  const { columns, rows, getRowKey, footer, emptyMessage, tableClassName, maxBodyRows } = props;
  const constrainBody = maxBodyRows !== undefined && rows.length >= maxBodyRows;
  const pin = constrainBody ? "sticky" : "static";
  const maxHeight = constrainBody
    ? `calc(${HEADER_HEIGHT} + (${String(maxBodyRows)} * ${ROW_HEIGHT}) + ${FOOTER_HEIGHT})`
    : undefined;
  const shellStyle: CSSProperties | undefined = maxHeight === undefined ? undefined : { maxHeight };
  const tableContainerProps = constrainBody ? { containerClassName: "overflow-visible" } : {};

  return (
    <div
      className={shellVariants({ body: constrainBody ? "constrained" : "free" })}
      style={shellStyle}
      data-max-body-rows={constrainBody ? maxBodyRows : undefined}
    >
      <Table className={cn(tableClassName)} {...tableContainerProps}>
        <TableHeader className={headerVariants({ pin })}>
          <TableRow className="hover:bg-muted/50">
            {columns.map((column) => {
              const { id, header, align, className, width } = column;
              const headStyle: CSSProperties | undefined =
                width === undefined ? undefined : { width };
              return (
                <TableHead
                  key={id}
                  className={cn(cellVariants({ align }), className)}
                  style={headStyle}
                >
                  {header}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <DataTableBody
          columns={columns}
          rows={rows}
          getRowKey={getRowKey}
          emptyMessage={emptyMessage}
        />
        {footer !== undefined && (
          <TableFooter className={footerVariants({ pin })}>
            <TableRow className="hover:bg-muted/30">
              {columns.map((column) => {
                const { id, align, className, width } = column;
                const cellStyle: CSSProperties | undefined =
                  width === undefined ? undefined : { width };
                return (
                  <TableCell
                    key={id}
                    className={cn(cellVariants({ align }), className)}
                    style={cellStyle}
                  >
                    {footer[id]}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  );
}
