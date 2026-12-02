"use client";

import { DataTable } from "@/components/data-table";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import {
  calculateProposalItemsCost,
  canAddProposalItem,
} from "@/features/proposals/lib/items/items";
import {
  addItemButtonTitle,
  VISIBLE_ITEM_ROWS,
} from "@/features/proposals/lib/items/items-table-view";
import { messages } from "@/i18n/es";
import {
  WORKSPACE_ITEMS_SECTION_CLASS,
  WORKSPACE_ITEMS_TOOLBAR_CLASS,
} from "@/features/proposals/lib/workspace/workspace-layout-classes";
import { formatCurrency } from "@/shared/format/format";
import type { ProposalItemsTableProps } from "@/types";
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
  const canAdd = canAddProposalItem(items);
  const addTitle = addItemButtonTitle(canAdd);
  return (
    <section className={WORKSPACE_ITEMS_SECTION_CLASS}>
      <div className={WORKSPACE_ITEMS_TOOLBAR_CLASS}>
        <Text as="h2" variant="section">
          {messages.proposals.items.heading}
        </Text>
        <Button
          type="button"
          variant="outline"
          onClick={onAdd}
          disabled={!canAdd}
          title={addTitle}
          aria-disabled={!canAdd}
        >
          {messages.proposals.items.add}
        </Button>
      </div>
      <DataTable
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        tableClassName="table-fixed"
        maxBodyRows={VISIBLE_ITEM_ROWS}
        footer={{
          work: messages.proposals.items.total,
          cost: <output className="font-semibold tabular-nums">{formatCurrency(total)}</output>,
        }}
      />
    </section>
  );
}
