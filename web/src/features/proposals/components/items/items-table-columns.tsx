import { Trash2Icon } from "lucide-react";
import type { DataTableColumn, ItemColumnHandlers, ProposalItem } from "@/types";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  createItemHandlers,
  itemHoursValue,
  itemRateValue,
  itemRemoveLabel,
  itemWorkValue,
} from "@/features/proposals/lib/items/item-fields";
import { calculateItemCost } from "@/features/proposals/lib/items/items";
import { messages } from "@/i18n/es";
import { formatCurrency } from "@/shared/format/format";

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
      width: "6.5rem",
      className: "w-[6.5rem]",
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
      width: "9rem",
      className: "w-[9rem]",
      cell: ({ id, hourly_rate }) => (
        <FormField
          id={"item-rate-" + String(id)}
          label={messages.proposals.items.columns.rate}
          hideLabel
        >
          <Input
            id={"item-rate-" + String(id)}
            inputMode="numeric"
            className="tabular-nums"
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
      width: "9rem",
      className: "w-[9rem] max-w-[9rem] overflow-hidden text-ellipsis",
      cell: ({ work, hours, hourly_rate }) => (
        <output className="block max-w-full overflow-hidden text-ellipsis font-medium tabular-nums">
          {formatCurrency(calculateItemCost({ work, hours, hourly_rate }))}
        </output>
      ),
    },
    {
      id: "remove",
      header: messages.proposals.items.columns.remove,
      width: "3.5rem",
      className: "w-[3.5rem]",
      cell: (item) => {
        const label = itemRemoveLabel(item.work);
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={label}
                title={label}
                onClick={removeField(item)}
              >
                <Trash2Icon aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        );
      },
    },
  ];
}
