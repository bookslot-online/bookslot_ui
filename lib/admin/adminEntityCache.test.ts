import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  clearAdminEntityCache,
  peekAdminEntity,
  rememberAdminEntity,
} from "./adminEntityCache";

function installMemorySessionStorage() {
  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key) {
      return data.has(key) ? data.get(key)! : null;
    },
    key(index) {
      return [...data.keys()][index] ?? null;
    },
    removeItem(key) {
      data.delete(key);
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: storage });
}

beforeEach(() => {
  installMemorySessionStorage();
});

afterEach(() => {
  clearAdminEntityCache();
});

describe("adminEntityCache", () => {
  it("returns the last remembered payload for the same key without waiting on a network", () => {
    rememberAdminEntity("workspace:ws_1", { id: "ws_1", hostLabel: "rose" });
    expect(peekAdminEntity("workspace:ws_1")).toEqual({ id: "ws_1", hostLabel: "rose" });
  });

  it("survives a memory clear by reading sessionStorage so a remount still has salon data", () => {
    rememberAdminEntity("workspace:ws_1", { id: "ws_1", accentColorHex: "#2a7564" });
    clearAdminEntityCache({ memoryOnly: true });
    expect(peekAdminEntity("workspace:ws_1")).toEqual({ id: "ws_1", accentColorHex: "#2a7564" });
  });
});
