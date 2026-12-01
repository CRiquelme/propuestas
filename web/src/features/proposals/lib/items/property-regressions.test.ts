import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import { calculateItemCost, isCompleteProposalItem } from "@/features/proposals/lib/items/items";
import { SerializedSaveQueue } from "@/features/proposals/lib/save/save-queue";
import type { Proposal, ProposalItem } from "@/features/proposals/types";
import { addItemToCurrentProposal } from "@/features/proposals/lib/items/item-mutations";
import { createTrialDataSource } from "@/features/proposals/api/trial-data-source";
import { createSaveController } from "@/features/proposals/lib/save-controller";
import { useEditorStore } from "@/features/proposals/stores/editor-store";

const incompleteItem = fc.record({
  id: fc.nat(),
  work: fc.constantFrom(null, "", "   "),
  hours: fc.integer({ min: 1, max: 1000 }),
  hourly_rate: fc.integer({ min: 1, max: 1_000_000 }),
  cost: fc.nat(),
});

async function flushPromises(): Promise<void> {
  for (let tick = 0; tick < 12; tick += 1) await Promise.resolve();
}

describe("properties for repaired regressions", () => {
  it("fix-96b312e: items sin trabajo no son completos ni suman costo", () => {
    fc.assert(
      fc.property(incompleteItem, (item) => {
        expect(isCompleteProposalItem(item)).toBe(false);
        expect(calculateItemCost(item)).toBe(0);
      }),
      { seed: 96_312 },
    );
  });

  it("fix-9f982c1: el trial mode pone en cero costos de non-positive hours", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: -1000, max: 0 }),
        fc.integer({ min: 1, max: 1_000_000 }),
        async (hours, hourly_rate) => {
          const source = createTrialDataSource();
          const proposal = await source.create();
          const item = proposal.items[0];
          if (item === undefined) throw new Error("Missing initial item.");
          const updated = await source.update({
            ...proposal,
            items: [{ ...item, work: "Valid work", hours, hourly_rate }],
          });
          expect(updated.items[0]?.cost).toBe(0);
          expect(updated.totals).toEqual({ net: 0, vat: 0, total: 0 });
        },
      ),
      { seed: 998_201, numRuns: 40 },
    );
  });

  it("fix-498c742: the queue accepts saves after any rejection", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.tuple(fc.string(), fc.string()).filter(([rejected, next]) => rejected !== next),
        async ([rejected, next]) => {
          const attempts: string[] = [];
          const queue = new SerializedSaveQueue<string>((value) => {
            attempts.push(value);
            if (value === rejected) return Promise.reject(new Error("failed"));
            return Promise.resolve();
          });
          await expect(queue.enqueue(rejected)).rejects.toThrow("failed");
          await queue.enqueue(next);
          expect(attempts).toEqual([rejected, next]);
        },
      ),
      { seed: 498_742, numRuns: 40 },
    );
  });

  it("refactor-458ac2a: stale saves update cache without replacing the active draft", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.tuple(fc.string(), fc.string()).filter(([saved, active]) => saved !== active),
        async ([savedTitle, activeTitle]) => {
          vi.useFakeTimers();
          try {
            const saved = {
              id: 7,
              title: savedTitle,
              applicant: null,
              email: null,
              description: null,
              hourly_rate: 20_000,
              document_type: "invoice" as const,
              amount_basis: "net" as const,
              tax_year: 2026,
              vat_basis_points: 1900,
              withholding_basis_points: 1525,
              totals: { net: 0, vat: 0, total: 0 },
              updated_at: null,
              items: [{ id: 1, work: "Work", hours: 1, hourly_rate: 20_000, cost: 20_000 }],
            };
            const active = { ...saved, title: activeTitle };
            let resolveSave: (proposal: Proposal) => void = () => undefined;
            const pending = new Promise<Proposal>((resolve) => {
              resolveSave = resolve;
            });
            const onSaved = vi.fn();
            useEditorStore.getState().load({ ...saved, title: "Initial" }, "detail-7");
            const controller = createSaveController("detail-7", { save: () => pending, onSaved });

            controller.scheduleSave(saved);
            await vi.advanceTimersByTimeAsync(300);
            useEditorStore.getState().load(active, "detail-8");
            resolveSave(saved);
            await flushPromises();

            expect(onSaved).toHaveBeenCalledWith(saved);
            expect(useEditorStore.getState().proposal.title).toBe(activeTitle);
          } finally {
            vi.useRealTimers();
          }
        },
      ),
      { seed: 458_202, numRuns: 20 },
    );
  });

  it("fix-146a819: adding an item preserves any concurrent edit", async () => {
    await fc.assert(
      fc.asyncProperty(fc.string(), fc.integer({ min: 1, max: 1_000_000 }), async (work, hours) => {
        const original: ProposalItem = {
          id: 1,
          work: null,
          hours: null,
          hourly_rate: 20_000,
          cost: 0,
        };
        const added: ProposalItem = {
          id: 2,
          work: null,
          hours: null,
          hourly_rate: 20_000,
          cost: 0,
        };
        let current: Proposal = {
          id: 7,
          title: "Propuesta",
          applicant: null,
          email: null,
          description: null,
          hourly_rate: 20_000,
          document_type: "invoice",
          amount_basis: "net",
          tax_year: 2026,
          vat_basis_points: 1900,
          withholding_basis_points: 1525,
          totals: { net: 0, vat: 0, total: 0 },
          updated_at: null,
          items: [original],
        };
        let resolveAdd: (item: ProposalItem) => void = () => undefined;
        const pending = new Promise<ProposalItem>((resolve) => {
          resolveAdd = resolve;
        });
        const operation = addItemToCurrentProposal(
          async () => pending,
          () => current,
          (proposal) => {
            current = proposal;
          },
        );
        current = {
          ...current,
          items: [{ ...original, work, hours, cost: hours * original.hourly_rate }],
        };
        resolveAdd(added);
        await operation;
        expect(current.items).toHaveLength(2);
        expect(current.items[0]).toMatchObject({ work, hours });
        expect(current.items[1]).toEqual(added);
      }),
      { seed: 146_819, numRuns: 40 },
    );
  });
});
