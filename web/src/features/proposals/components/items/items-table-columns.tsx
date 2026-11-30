import type { DataTableColumn } from "@/components/data-table-types";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { itemsCopy } from "@/features/proposals/lib/copy/items";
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
      header: itemsCopy.columns.work,
      cell: ({ id, work }) => (
        <FormField id={"item-work-" + String(id)} label={itemsCopy.columns.work} hideLabel>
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
      header: itemsCopy.columns.hours,
      cell: ({ id, hours }) => (
        <FormField id={"item-hours-" + String(id)} label={itemsCopy.columns.hours} hideLabel>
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
      header: itemsCopy.columns.rate,
      cell: ({ id, hourly_rate }) => (
        <FormField id={"item-rate-" + String(id)} label={itemsCopy.columns.rate} hideLabel>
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
      header: itemsCopy.columns.cost,
      align: "end",
      cell: ({ work, hours, hourly_rate }) => (
        <output className="font-medium tabular-nums">
          {formatCurrency(calculateItemCost({ work, hours, hourly_rate }))}
        </output>
      ),
    },
    {
      id: "remove",
      header: itemsCopy.columns.remove,
      cell: (item) => (
        <Button
          type="button"
          variant="ghost"
          aria-label={itemRemoveLabel(item.work)}
          onClick={removeField(item)}
        >
          {itemsCopy.remove}
        </Button>
      ),
    },
  ];
}
