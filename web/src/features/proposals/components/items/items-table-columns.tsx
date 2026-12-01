import type { DataTableColumn } from "@/components/data-table-types";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { messages } from "@/i18n/es";
import {
  createItemHandlers,
  itemHoursValue,
  itemRateValue,
  itemRemoveLabel,
  itemWorkValue,
} from "@/features/proposals/lib/items/item-fields";
import { calculateItemCost } from "@/features/proposals/lib/items/items";
import { formatCurrency } from "@/shared/format/format";
import type { ItemColumnHandlers, ProposalItem } from "@/features/proposals/types";

export function buildItemColumns(handlers: ItemColumnHandlers): DataTableColumn<ProposalItem>[] {
  const { rates } = handlers;
  const {
    work: workField,
    hours: hoursField,
    rate: rateField,
    remove: removeField,
  } = createItemHandlers(handlers);
  return [
    {
      id: "work",
      header: messages.proposals.items.columns.work,
      cell: ({ id, work }) => (
        <FormField
          id={"item-work-" + String(id)}
          label={messages.proposals.items.columns.work}
          hideLabel
        >
          <Input
            id={"item-work-" + String(id)}
            value={itemWorkValue(work)}
            onChange={workField(id)}
          />
        </FormField>
      ),
    },
    {
      id: "hours",
      header: messages.proposals.items.columns.hours,
      cell: ({ id, hours }) => (
        <FormField
          id={"item-hours-" + String(id)}
          label={messages.proposals.items.columns.hours}
          hideLabel
        >
          <Input
            id={"item-hours-" + String(id)}
            type="number"
            min="1"
            step="1"
            value={itemHoursValue(hours)}
            onChange={hoursField(id)}
          />
        </FormField>
      ),
    },
    {
      id: "rate",
      header: messages.proposals.items.columns.rate,
      cell: ({ id, hourly_rate }) => (
        <FormField
          id={"item-rate-" + String(id)}
          label={messages.proposals.items.columns.rate}
          hideLabel
        >
          <Input
            id={"item-rate-" + String(id)}
            type="number"
            min="1"
            step="1"
            value={itemRateValue(rates, id, hourly_rate)}
            onChange={rateField(id)}
          />
        </FormField>
      ),
    },
    {
      id: "cost",
      header: messages.proposals.items.columns.cost,
      align: "end",
      cell: ({ work, hours, hourly_rate }) => (
        <output className="font-medium tabular-nums">
          {formatCurrency(calculateItemCost({ work, hours, hourly_rate }))}
        </output>
      ),
    },
    {
      id: "remove",
      header: messages.proposals.items.columns.remove,
      cell: (item) => (
        <Button
          type="button"
          variant="ghost"
          aria-label={itemRemoveLabel(item.work)}
          onClick={removeField(item)}
        >
          {messages.proposals.items.remove}
        </Button>
      ),
    },
  ];
}
