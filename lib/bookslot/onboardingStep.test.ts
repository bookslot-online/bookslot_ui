import { describe, expect, it } from "vitest";
import { initialOnboardingStep, shouldRedirectPublishedOnboarding } from "./onboardingStep";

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
  it("is true only when the loaded workspace is published", () => {
    expect(shouldRedirectPublishedOnboarding({ published: true })).toBe(true);
    expect(shouldRedirectPublishedOnboarding({ published: false })).toBe(false);
    expect(shouldRedirectPublishedOnboarding(null)).toBe(false);
  });
});
