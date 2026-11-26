import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readTranslationJobDismissed,
  shouldAttachTranslationJobDialog,
  translationJobDismissedKey,
  writeTranslationJobDismissed,
} from "./translationJobUi";

describe("shouldAttachTranslationJobDialog", () => {
  it("reopens only a running job that the owner has not closed", () => {
    expect(shouldAttachTranslationJobDialog("RUNNING", false)).toBe(true);
    expect(shouldAttachTranslationJobDialog("RUNNING", true)).toBe(false);
    expect(shouldAttachTranslationJobDialog("DONE", false)).toBe(false);
    expect(shouldAttachTranslationJobDialog("FAILED", false)).toBe(false);
  });
});

describe("translation job dismissed flag", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("remembers a closed running job for the session", () => {
    const store = new Map<string, string>();
    const sessionStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    };
    vi.stubGlobal("window", { sessionStorage });

    expect(readTranslationJobDismissed("ws_1")).toBe(false);
    writeTranslationJobDismissed("ws_1", true);
    expect(store.get(translationJobDismissedKey("ws_1"))).toBe("1");
    expect(readTranslationJobDismissed("ws_1")).toBe(true);
    writeTranslationJobDismissed("ws_1", false);
    expect(readTranslationJobDismissed("ws_1")).toBe(false);
  });
});
