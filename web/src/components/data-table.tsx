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

const headerVariants = cva("", {
  variants: {
    pin: {
      sticky: "sticky top-0 z-20",
      static: "bg-muted/50",
    },
  },
  defaultVariants: { pin: "static" },
});

const footerVariants = cva("", {
  variants: {
    pin: {
      sticky: "sticky bottom-0 z-10 bg-muted",
      static: "bg-muted/30",
    },
  },
  defaultVariants: { pin: "static" },
});

const pinnedCellVariants = cva("", {
  variants: {
    pin: {
      sticky: "bg-muted",
      static: "",
    },
  },
  defaultVariants: { pin: "static" },
});

const pinnedRowVariants = cva("", {
  variants: {
    pin: {
      sticky: "bg-muted hover:bg-muted has-aria-expanded:bg-muted",
      static: "",
    },
    tone: {
      header: "",
      footer: "",
    },
  },
  compoundVariants: [
    { pin: "static", tone: "header", class: "hover:bg-muted/50" },
    { pin: "static", tone: "footer", class: "hover:bg-muted/30" },
  ],
  defaultVariants: { pin: "static", tone: "header" },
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
          <TableRow className={pinnedRowVariants({ pin, tone: "header" })}>
            {columns.map((column) => {
              const { id, header, align, className, width } = column;
              const headStyle: CSSProperties | undefined =
                width === undefined ? undefined : { width };
              return (
                <TableHead
                  key={id}
                  className={cn(cellVariants({ align }), pinnedCellVariants({ pin }), className)}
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
            <TableRow className={pinnedRowVariants({ pin, tone: "footer" })}>
              {columns.map((column) => {
                const { id, align, className, width } = column;
                const cellStyle: CSSProperties | undefined =
                  width === undefined ? undefined : { width };
                return (
                  <TableCell
                    key={id}
                    className={cn(cellVariants({ align }), pinnedCellVariants({ pin }), className)}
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
