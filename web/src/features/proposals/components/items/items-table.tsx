"use client";

import { DataTable } from "@/components/data-table";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { itemsCopy } from "@/features/proposals/lib/copy/items";
import { calculateProposalItemsCost } from "@/features/proposals/lib/items";
import { formatCurrency } from "@/lib/format";
import type { ProposalItem } from "@/features/proposals/types";
import { buildItemColumns } from "./items-table-columns";

type Props = {
  items: ProposalItem[];
  rates: Record<number, string>;
  onItemChange: (itemId: number, updates: Partial<ProposalItem>) => void;
  onRateChange: (itemId: number, value: string) => void;
  onAdd: () => void;
  onRemove: (item: ProposalItem) => void;
};

export function ProposalItemsTable({
  items,
  rates,
  onItemChange,
  onRateChange,
  onAdd,
  onRemove,
}: Props) {
  const total = calculateProposalItemsCost(items);
  const columns = buildItemColumns({ rates, onItemChange, onRateChange, onRemove });
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Text as="h2" variant="section">
          {itemsCopy.heading}
        </Text>
        <Button type="button" variant="outline" onClick={onAdd}>
          {itemsCopy.add}
        </Button>
      </div>
      <DataTable
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        footer={{
          work: itemsCopy.total,
          cost: <output className="font-semibold tabular-nums">{formatCurrency(total)}</output>,
        }}
      />
    </section>
  );
}
