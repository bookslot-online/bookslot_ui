import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ONBOARDING_DRAFT_KEY,
  clearOnboardingDraft,
  onboardingDraftStorageKey,
  readOnboardingDraft,
  resolveOnboardingDraftRestore,
  shouldPersistOnboardingDraft,
  writeOnboardingDraft,
} from "./onboardingDraft";
import type { OnboardingTreatmentDraft } from "./onboardingTreatments";

describe("onboarding draft", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function memoryStore(initial: Record<string, string> = {}) {
    const store = { ...initial };
    const localStorage = {
      getItem: (key: string) => (key in store ? store[key] : null),
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      key: (index: number) => Object.keys(store)[index] ?? null,
      get length() {
        return Object.keys(store).length;
      },
    };
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    return store;
  }

  it("round-trips displayName, rawLabel, and treatments under a namespaced draft key", () => {
    const store = memoryStore();
    const treatments: OnboardingTreatmentDraft[] = [
      { title: "Манікюр", priceMajor: "450", durationMinutes: "60" },
    ];
    writeOnboardingDraft(
      {
        displayName: "Оксана Коваль",
        rawLabel: "oksana-nails",
        treatments,
      },
      "oksana@studio.com",
    );
    const key = onboardingDraftStorageKey("oksana@studio.com");
    expect(key).toBe(`${ONBOARDING_DRAFT_KEY}.oksana@studio.com`);
    expect(JSON.parse(store[key])).toEqual({
      displayName: "Оксана Коваль",
      rawLabel: "oksana-nails",
      treatments,
    });
    expect(store[ONBOARDING_DRAFT_KEY]).toBeUndefined();
    expect(readOnboardingDraft("oksana@studio.com")).toEqual({
      displayName: "Оксана Коваль",
      rawLabel: "oksana-nails",
      treatments,
    });
    expect(readOnboardingDraft("other@studio.com")).toBeNull();
  });

  it("round-trips displayName after a workspace would exist while unpublished", () => {
    memoryStore();
    expect(shouldPersistOnboardingDraft({ ready: true, published: false })).toBe(true);
    writeOnboardingDraft({
      displayName: "Студія Лев",
      rawLabel: "lev",
      treatments: [],
    });
    expect(readOnboardingDraft()?.displayName).toBe("Студія Лев");
  });

  it("stops persisting once published, live, or not ready", () => {
    expect(shouldPersistOnboardingDraft({ ready: false, published: false })).toBe(false);
    expect(shouldPersistOnboardingDraft({ ready: true, published: true })).toBe(false);
    expect(shouldPersistOnboardingDraft({ ready: true, publishedOk: true })).toBe(false);
    expect(shouldPersistOnboardingDraft({ ready: true, liveUrl: "https://lev.bookslot.app" })).toBe(
      false,
    );
  });

  it("restores displayName when workspace title is empty and rawLabel only if host is unlocked", () => {
    const localTreatments: OnboardingTreatmentDraft[] = [
      { title: "Педикюр", priceMajor: "500", durationMinutes: "45" },
    ];
    const restored = resolveOnboardingDraftRestore({
      draft: {
        displayName: "Студія Лев",
        rawLabel: "draft-label",
        treatments: localTreatments,
      },
      hasWorkspace: true,
      workspaceTitle: "",
      hostLocked: true,
      serverTreatments: [],
    });
    expect(restored.displayName).toBe("Студія Лев");
    expect(restored.rawLabel).toBeUndefined();
    expect(restored.treatments).toEqual(localTreatments);
  });

  it("keeps server title, host, and treatments when the API already has treatments", () => {
    const serverTreatments: OnboardingTreatmentDraft[] = [
      { title: "A", priceMajor: "10", durationMinutes: "30" },
    ];
    const restored = resolveOnboardingDraftRestore({
      draft: {
        displayName: "Local name",
        rawLabel: "local-host",
        treatments: [
          { title: "A", priceMajor: "10", durationMinutes: "30" },
          { title: "B", priceMajor: "20", durationMinutes: "45" },
        ],
      },
      hasWorkspace: true,
      workspaceTitle: "Server Studio",
      hostLocked: true,
      serverTreatments,
    });
    expect(restored.displayName).toBeUndefined();
    expect(restored.rawLabel).toBeUndefined();
    expect(restored.treatments).toEqual(serverTreatments);
  });

  it("does not replace server treatments with a local draft from another session", () => {
    const restored = resolveOnboardingDraftRestore({
      draft: {
        displayName: "Other owner",
        rawLabel: "other",
        treatments: [{ title: "Foreign", priceMajor: "99", durationMinutes: "15" }],
      },
      hasWorkspace: true,
      workspaceTitle: "Owned Studio",
      hostLocked: true,
      serverTreatments: [{ title: "Owned", priceMajor: "10", durationMinutes: "30" }],
    });
    expect(restored.treatments).toEqual([{ title: "Owned", priceMajor: "10", durationMinutes: "30" }]);
  });

  it("clears the global key and namespaced draft keys", () => {
    const store = memoryStore();
    writeOnboardingDraft({ displayName: "X", rawLabel: "x", treatments: [] });
    writeOnboardingDraft({ displayName: "Y", rawLabel: "y", treatments: [] }, "y@studio.com");
    clearOnboardingDraft();
    expect(store[ONBOARDING_DRAFT_KEY]).toBeUndefined();
    expect(store[onboardingDraftStorageKey("y@studio.com")]).toBeUndefined();
    expect(readOnboardingDraft()).toBeNull();
    expect(readOnboardingDraft("y@studio.com")).toBeNull();
  });
});
