import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ONBOARDING_STEP_KEY,
  initialOnboardingStep,
  readOnboardingUiStep,
  shouldRedirectPublishedOnboarding,
} from "./onboardingStep";

describe("initialOnboardingStep", () => {
  it("restores the stored step only when the JWT has a workspaceId", () => {
    expect(initialOnboardingStep("ws_maria-nails", 3)).toBe(3);
  });

  it("starts at step 1 when the JWT has no workspaceId", () => {
    expect(initialOnboardingStep(null, 4)).toBe(1);
    expect(initialOnboardingStep("", 2)).toBe(1);
  });
});

describe("shouldRedirectPublishedOnboarding", () => {
  it("does not auto-redirect a published workspace away from the live URL screen", () => {
    expect(shouldRedirectPublishedOnboarding({ published: true })).toBe(false);
    expect(shouldRedirectPublishedOnboarding({ published: false })).toBe(false);
    expect(shouldRedirectPublishedOnboarding(null)).toBe(false);
  });
});

describe("readOnboardingUiStep", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubStep(raw: string) {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => (key === ONBOARDING_STEP_KEY ? raw : null),
      },
    });
  }

  it("clamps a stored step above the four-step wizard to 4", () => {
    stubStep("7");
    expect(readOnboardingUiStep()).toBe(4);
    stubStep("5");
    expect(readOnboardingUiStep()).toBe(4);
  });

  it("keeps a stored step within 1–4", () => {
    stubStep("4");
    expect(readOnboardingUiStep()).toBe(4);
    stubStep("2");
    expect(readOnboardingUiStep()).toBe(2);
  });
});
