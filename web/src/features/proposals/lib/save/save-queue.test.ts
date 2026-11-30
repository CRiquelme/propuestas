import { expect, it } from "vitest";
import { SerializedSaveQueue } from "./save-queue";

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

it("serializes saves and persists only the latest queued value", async () => {
  const firstSave = deferred<boolean>();
  const savedValues: string[] = [];
  const queue = new SerializedSaveQueue(async (value: string) => {
    savedValues.push(value);

    if (value === "first") {
      await firstSave.promise;
    }
  });

  const completed = queue.enqueue("first");
  void queue.enqueue("second");
  void queue.enqueue("latest");

  expect(savedValues).toEqual(["first"]);

  firstSave.resolve(true);
  await completed;

  expect(savedValues).toEqual(["first", "latest"]);
});

it("continues saving after a save rejects", async () => {
  const savedValues: string[] = [];
  const queue = new SerializedSaveQueue((value: string): Promise<void> => {
    savedValues.push(value);

    if (value === "first") {
      return Promise.reject(new Error("falló el primer guardado"));
    }
    return Promise.resolve();
  });

  await expect(queue.enqueue("first")).rejects.toThrow("falló el primer guardado");
  await queue.enqueue("second");

  expect(savedValues).toEqual(["first", "second"]);
});

it("cancel descarta lo que seguía en cola y espera al guardado en curso", async () => {
  const firstSave = deferred<boolean>();
  const savedValues: string[] = [];
  const queue = new SerializedSaveQueue(async (value: string) => {
    savedValues.push(value);
    if (value === "first") await firstSave.promise;
  });

  const completed = queue.enqueue("first");
  void queue.enqueue("second");
  const cancelled = queue.cancel();
  firstSave.resolve(true);
  await Promise.all([completed, cancelled]);

  expect(savedValues).toEqual(["first"]);
  await queue.enqueue("third");
  expect(savedValues).toEqual(["first", "third"]);
});
