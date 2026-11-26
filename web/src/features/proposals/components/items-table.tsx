"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { isCompleteProposalItem } from "@/features/proposals/lib/items";
import type { ProposalItem } from "@/features/proposals/types";

type Props = { items: ProposalItem[]; rates: Record<number, string>; onItemChange: (itemId: number, updates: Partial<ProposalItem>) => void; onRateChange: (itemId: number, value: string) => void; onAdd: () => void; onRemove: (item: ProposalItem) => void };

export function ProposalItemsTable({ items, rates, onItemChange, onRateChange, onAdd, onRemove }: Props) {
  const total = items.reduce((sum, item) => sum + (isCompleteProposalItem(item) && item.hours !== null ? item.hours * item.hourly_rate : 0), 0);
  return <section className="flex flex-col gap-4">
    <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Ítems</h2><Button type="button" variant="outline" onClick={onAdd}>Añadir ítem</Button></div>
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader><TableRow><TableHead>Trabajo</TableHead><TableHead>Horas</TableHead><TableHead>Valor hora</TableHead><TableHead className="text-right">Costo</TableHead><TableHead>Quitar</TableHead></TableRow></TableHeader>
        <TableBody>{items.map((item) => <TableRow key={item.id}>
          <TableCell><Label className="sr-only" htmlFor={"item-work-" + String(item.id)}>Trabajo</Label><Input id={"item-work-" + String(item.id)} value={item.work ?? ""} onChange={(event) => { onItemChange(item.id, { work: event.currentTarget.value || null }); }} /></TableCell>
          <TableCell><Label className="sr-only" htmlFor={"item-hours-" + String(item.id)}>Horas</Label><Input id={"item-hours-" + String(item.id)} type="number" min="1" step="1" value={item.hours ?? ""} onChange={(event) => { const value = event.currentTarget.value; const hours = value === "" ? null : Number(value); if (hours === null || Number.isInteger(hours)) onItemChange(item.id, { hours }); }} /></TableCell>
          <TableCell><Label className="sr-only" htmlFor={"item-rate-" + String(item.id)}>Valor hora</Label><Input id={"item-rate-" + String(item.id)} type="number" min="1" step="1" value={rates[item.id] ?? String(item.hourly_rate)} onChange={(event) => { onRateChange(item.id, event.currentTarget.value); }} /></TableCell>
          <TableCell className="text-right"><output className="font-medium tabular-nums">{formatCurrency(isCompleteProposalItem(item) && item.hours !== null ? item.hours * item.hourly_rate : 0)}</output></TableCell>
          <TableCell><Button type="button" variant="ghost" aria-label={"Quitar ítem: " + (item.work?.trim() || "sin descripción")} onClick={() => { onRemove(item); }}>Quitar ítem</Button></TableCell>
        </TableRow>)}</TableBody>
        <TableFooter><TableRow><TableCell colSpan={3}>Total de ítems</TableCell><TableCell className="text-right"><output className="font-semibold tabular-nums">{formatCurrency(total)}</output></TableCell><TableCell /></TableRow></TableFooter>
      </Table>
    </div>
  </section>;
}
