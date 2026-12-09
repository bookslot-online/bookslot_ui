import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
const createdScripts: Array<{ dataset: Record<string, string>; src: string; async: boolean; onload: (() => void) | null }> =
  [];
let appendChild: ReturnType<typeof vi.fn>;

function installBrowserGlobals() {
  store.clear();
  createdScripts.length = 0;
  appendChild = vi.fn((node: { dataset: Record<string, string> }) => node);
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
  const document = {
    createElement: vi.fn((tag: string) => {
      if (tag !== "script") throw new Error(`unexpected tag ${tag}`);
      const script = { dataset: {} as Record<string, string>, src: "", async: false, onload: null as (() => void) | null, onerror: null };
      createdScripts.push(script);
      return script;
    }),
    querySelector: vi.fn(() => null),
    head: { appendChild },
  };
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("document", document);
  vi.stubGlobal("window", {
    localStorage,
    google: undefined,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  });
}

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
  installBrowserGlobals();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("loadGoogleMapsPlaces consent gate", () => {
  it("does not inject a script when maps consent is false", async () => {
    const { loadGoogleMapsPlaces } = await import("./googleMapsLoader");
    await expect(loadGoogleMapsPlaces("en")).rejects.toThrow("maps_consent_required");
    expect(document.createElement).not.toHaveBeenCalled();
    expect(appendChild).not.toHaveBeenCalled();
    expect(createdScripts).toHaveLength(0);
  });

  it("still resolves when Maps is already on window without injecting", async () => {
    (window as Window & { google?: { maps: { places: object } } }).google = {
      maps: { places: {} },
    };
    const { loadGoogleMapsPlaces } = await import("./googleMapsLoader");
    await expect(loadGoogleMapsPlaces("en")).resolves.toBeUndefined();
    expect(appendChild).not.toHaveBeenCalled();
  });

  it("injects the Places script only after optional Maps consent", async () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY", "test-key");
    const { setCookieConsent } = await import("../legal/cookieConsent");
    setCookieConsent({ maps: true, decidedAt: "2026-12-09T00:00:00.000Z" });
    const { loadGoogleMapsPlaces } = await import("./googleMapsLoader");
    const pending = loadGoogleMapsPlaces("en");
    expect(createdScripts).toHaveLength(1);
    expect(createdScripts[0]?.dataset.bookslot).toBe("gmaps");
    expect(appendChild).toHaveBeenCalledTimes(1);
    createdScripts[0]?.onload?.();
    await expect(pending).resolves.toBeUndefined();
  });
});
