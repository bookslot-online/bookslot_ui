import { describe, expect, it } from "vitest";
import {
  consumeLoggedOutGuard,
  LOGOUT_GUARD_KEY,
  markLoggedOut,
  shouldEnterSessionFromLoginPage,
} from "./logoutGuard";

function memoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    get length() {
      return store.size;
    },
    key: (index: number) => [...store.keys()][index] ?? null,
    store,
  } as Storage & { store: Map<string, string> };
}

describe("logoutGuard", () => {
  it("blocks auto-enter once after logout", () => {
    const storage = memoryStorage();
    markLoggedOut(storage);
    expect(storage.getItem(LOGOUT_GUARD_KEY)).toBe("1");
    expect(consumeLoggedOutGuard(storage)).toBe(true);
    expect(consumeLoggedOutGuard(storage)).toBe(false);
    expect(shouldEnterSessionFromLoginPage({ justLoggedOut: true, hasUser: true })).toBe(false);
    expect(shouldEnterSessionFromLoginPage({ justLoggedOut: false, hasUser: true })).toBe(true);
    expect(shouldEnterSessionFromLoginPage({ justLoggedOut: false, hasUser: false })).toBe(false);
  });
});
