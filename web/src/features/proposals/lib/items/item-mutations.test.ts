import { expect, it, vi } from "vitest";
import { addItemToCurrentProposal } from "./item-mutations";
import type { Proposal, ProposalItem } from "@/types";

function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

it("editar el 1.º ítem mientras se añade el 2.º no lo borra", async () => {
  const firstItem: ProposalItem = {
    id: 1,
    work: "Base",
    hours: 1,
    hourly_rate: 20000,
    cost: 20000,
  };
  let currentProposal: Proposal = {
    id: 7,
    title: "Propuesta",
    applicant: null,
    email: null,
    description: null,
    hourly_rate: 20000,
    document_type: "invoice",
    amount_basis: "net",
    tax_year: 2026,
    vat_basis_points: 1900,
    withholding_basis_points: 1525,
    totals: { net: 0, vat: 0, total: 0 },
    updated_at: null,
    items: [firstItem],
  };
  const secondItem: ProposalItem = { id: 2, work: null, hours: null, hourly_rate: 20000, cost: 0 };
  const pendingItem = deferred<ProposalItem>();
  const addItemRequest = vi.fn((proposal: Proposal) => {
    expect(proposal).toBe(currentProposal);
    return pendingItem.promise;
  });
  const saveProposal = vi.fn((next: Proposal) => {
    currentProposal = next;
  });

  const pendingAdd = addItemToCurrentProposal(addItemRequest, () => currentProposal, saveProposal);
  currentProposal = {
    ...currentProposal,
    items: [{ ...firstItem, work: "Consultoría", hours: 2, hourly_rate: 25000, cost: 50000 }],
  };
  pendingItem.resolve(secondItem);
  await pendingAdd;

  expect(addItemRequest).toHaveBeenCalledOnce();
  expect(currentProposal.items).toHaveLength(2);
  expect(currentProposal.items[0]).toMatchObject({
    work: "Consultoría",
    hours: 2,
    hourly_rate: 25000,
    cost: 50000,
  });
});

it("no llama al API si hay un ítem vacío", async () => {
  const emptyItem: ProposalItem = { id: 1, work: null, hours: null, hourly_rate: 20000, cost: 0 };
  const currentProposal: Proposal = {
    id: 7,
    title: "Propuesta",
    applicant: null,
    email: null,
    description: null,
    hourly_rate: 20000,
    document_type: "invoice",
    amount_basis: "net",
    tax_year: 2026,
    vat_basis_points: 1900,
    withholding_basis_points: 1525,
    totals: { net: 0, vat: 0, total: 0 },
    updated_at: null,
    items: [emptyItem],
  };
  const addItemRequest = vi.fn();
  const saveProposal = vi.fn();

  await addItemToCurrentProposal(addItemRequest, () => currentProposal, saveProposal);

  expect(addItemRequest).not.toHaveBeenCalled();
  expect(saveProposal).not.toHaveBeenCalled();
});
