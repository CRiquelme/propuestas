import { describe, expect, it } from "vitest";
import { lastOpenedKey, readLastOpened, writeLastOpened } from "./last-opened";

type TestStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

function memoryStorage(): TestStorage {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  };
}

describe("última propuesta abierta", () => {
  it("guarda un recuerdo distinto para cada usuario", () => {
    const storage = memoryStorage();
    const first = lastOpenedKey(1);
    const second = lastOpenedKey(2);
    writeLastOpened(storage, first, 7);
    writeLastOpened(storage, second, 12);

    expect(readLastOpened(storage, first)).toBe(7);
    expect(readLastOpened(storage, second)).toBe(12);
  });

  it("ignora valores que no son un id válido", () => {
    const storage = memoryStorage();
    const key = lastOpenedKey(3);
    storage.setItem(key, "ajena");
    expect(readLastOpened(storage, key)).toBeNull();

    storage.setItem(key, "999999999999999999999999");
    expect(readLastOpened(storage, key)).toBeNull();
  });

  it("borra el recuerdo al eliminar la propuesta abierta", () => {
    const storage = memoryStorage();
    const key = lastOpenedKey(4);
    writeLastOpened(storage, key, 9);
    writeLastOpened(storage, key, null);

    expect(readLastOpened(storage, key)).toBeNull();
  });
});
