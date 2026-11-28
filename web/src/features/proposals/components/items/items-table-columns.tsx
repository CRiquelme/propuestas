import type { DataTableColumn } from "@/components/data-table";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { calculateItemCost, parseItemHours } from "@/features/proposals/lib/items";
import { formatCurrency } from "@/lib/format";
import type { ProposalItem } from "@/features/proposals/types";

export type ItemColumnHandlers = {
  rates: Record<number, string>;
  onItemChange: (itemId: number, updates: Partial<ProposalItem>) => void;
  onRateChange: (itemId: number, value: string) => void;
  onRemove: (item: ProposalItem) => void;
};

export function buildItemColumns({
  rates,
  onItemChange,
  onRateChange,
  onRemove,
}: ItemColumnHandlers): DataTableColumn<ProposalItem>[] {
  return [
    {
      id: "work",
      header: "Trabajo",
      cell: (item) => {
        const { id, work } = item;
        return (
          <FormField id={"item-work-" + String(id)} label="Trabajo" hideLabel>
            <Input
              id={"item-work-" + String(id)}
              value={work ?? ""}
              onChange={(event) => {
                onItemChange(id, { work: event.currentTarget.value || null });
              }}
            />
          </FormField>
        );
      },
    },
    {
      id: "hours",
      header: "Horas",
      cell: (item) => {
        const { id, hours } = item;
        return (
          <FormField id={"item-hours-" + String(id)} label="Horas" hideLabel>
            <Input
              id={"item-hours-" + String(id)}
              type="number"
              min="1"
              step="1"
              value={hours ?? ""}
              onChange={(event) => {
                const parsed = parseItemHours(event.currentTarget.value);
                if (parsed !== undefined) onItemChange(id, { hours: parsed });
              }}
            />
          </FormField>
        );
      },
    },
    {
      id: "rate",
      header: "Valor hora",
      cell: (item) => {
        const { id, hourly_rate } = item;
        return (
          <FormField id={"item-rate-" + String(id)} label="Valor hora" hideLabel>
            <Input
              id={"item-rate-" + String(id)}
              type="number"
              min="1"
              step="1"
              value={rates[id] ?? String(hourly_rate)}
              onChange={(event) => {
                onRateChange(id, event.currentTarget.value);
              }}
            />
          </FormField>
        );
      },
    },
    {
      id: "cost",
      header: "Costo",
      align: "end",
      cell: (item) => {
        const { work, hours, hourly_rate } = item;
        return (
          <output className="font-medium tabular-nums">
            {formatCurrency(calculateItemCost({ work, hours, hourly_rate }))}
          </output>
        );
      },
    },
    {
      id: "remove",
      header: "Quitar",
      cell: (item) => {
        const { work } = item;
        return (
          <Button
            type="button"
            variant="ghost"
            aria-label={"Quitar ítem: " + (work?.trim() || "sin descripción")}
            onClick={() => {
              onRemove(item);
            }}
          >
            Quitar ítem
          </Button>
        );
      },
    },
  ];
}
