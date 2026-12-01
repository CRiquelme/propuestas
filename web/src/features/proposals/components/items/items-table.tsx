"use client";

import { DataTable } from "@/components/data-table";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { messages } from "@/i18n/es";
import { calculateProposalItemsCost } from "@/features/proposals/lib/items/items";
import type { ProposalItemsTableProps } from "@/features/proposals/types";
import { formatCurrency } from "@/shared/format/format";
import { buildItemColumns } from "./items-table-columns";

export function ProposalItemsTable({
  items,
  rates,
  onItemChange,
  onRateChange,
  onAdd,
  onRemove,
}: ProposalItemsTableProps) {
  const total = calculateProposalItemsCost(items);
  const columns = buildItemColumns({ rates, onItemChange, onRateChange, onRemove });
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Text as="h2" variant="section">
          {messages.proposals.items.heading}
        </Text>
        <Button type="button" variant="outline" onClick={onAdd}>
          {messages.proposals.items.add}
        </Button>
      </div>
      <DataTable
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        footer={{
          work: messages.proposals.items.total,
          cost: <output className="font-semibold tabular-nums">{formatCurrency(total)}</output>,
        }}
      />
    </section>
  );
}
