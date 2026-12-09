import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  COOKIE_CONSENT_KEY,
  hasMapsConsent,
  openCookieSettings,
  readCookieConsent,
  setCookieConsent,
  subscribeCookieSettings,
} from "./cookieConsent";

function installMemoryStorage() {
  const store = new Map<string, string>();
  const localStorage = {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    clear() {
      store.clear();
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("window", {
    localStorage,
    addEventListener: (type: string, cb: EventListener) => {
      listeners.get(type)?.add(cb) ?? listeners.set(type, new Set([cb]));
    },
    removeEventListener: (type: string, cb: EventListener) => {
      listeners.get(type)?.delete(cb);
    },
    dispatchEvent: (event: Event) => {
      listeners.get(event.type)?.forEach((cb) => cb(event));
      return true;
    },
  });
}

const listeners = new Map<string, Set<EventListener>>();

beforeEach(() => {
  listeners.clear();
  installMemoryStorage();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cookie consent", () => {
  it("treats missing consent as Maps off", () => {
    localStorage.clear();
    expect(hasMapsConsent()).toBe(false);
    expect(readCookieConsent()).toBeNull();
  });

  it("turns Maps on only after accept optional", () => {
    setCookieConsent({ maps: false, decidedAt: "2026-12-09T00:00:00.000Z" });
    expect(hasMapsConsent()).toBe(false);
    setCookieConsent({ maps: true, decidedAt: "2026-12-09T00:00:00.000Z" });
    expect(hasMapsConsent()).toBe(true);
  });

  it("persists versioned consent under the product key", () => {
    const saved = setCookieConsent({ maps: false, decidedAt: "2026-12-09T00:00:00.000Z" });
    expect(saved).toEqual({ v: 1, maps: false, decidedAt: "2026-12-09T00:00:00.000Z" });
    expect(JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY)!)).toEqual(saved);
    expect(readCookieConsent()).toEqual(saved);
  });

  it("reopens settings via subscribeCookieSettings and the window event", () => {
    let count = 0;
    const unsubscribe = subscribeCookieSettings(() => {
      count += 1;
    });
    openCookieSettings();
    window.dispatchEvent(new Event("bookslot:cookie-settings"));
    expect(count).toBe(2);
    unsubscribe();
    openCookieSettings();
    expect(count).toBe(2);
  });
});
