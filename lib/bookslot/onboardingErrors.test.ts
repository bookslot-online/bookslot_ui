import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { isHostLabelTakenError, isWorkspaceAlreadyExistsError } from "./onboardingErrors";

describe("onboarding workspace create errors", () => {
  it("does not map workspace_already_exists to taken", () => {
    const spring = new ApiRequestError(
      JSON.stringify({ error: "Conflict", message: "workspace_already_exists" }),
      409,
    );
    expect(isWorkspaceAlreadyExistsError(spring)).toBe(true);
    expect(isHostLabelTakenError(spring)).toBe(false);
  });

  it("recognizes host_label_taken", () => {
    const err = new ApiRequestError("host_label_taken", 409);
    expect(isHostLabelTakenError(err)).toBe(true);
    expect(isWorkspaceAlreadyExistsError(err)).toBe(false);
  });

  it("does not treat a generic 409 as taken", () => {
    const err = new ApiRequestError("conflict", 409);
    expect(isHostLabelTakenError(err)).toBe(false);
  });
});
