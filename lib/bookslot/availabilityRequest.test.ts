import { describe, expect, it } from "vitest";
import {
  isAbortError,
  resolveAvailabilityView,
  shouldApplyAvailabilityResult,
} from "./availabilityRequest";

describe("shouldApplyAvailabilityResult", () => {
  it("applies only when the label still matches and the request was not aborted", () => {
    expect(shouldApplyAvailabilityResult({ requestedLabel: "maria-nails", currentLabel: "maria-nails", aborted: false })).toBe(
      true,
    );
  });

  it("drops stale or aborted responses so checking is not left stuck on the old label", () => {
    expect(shouldApplyAvailabilityResult({ requestedLabel: "old-label", currentLabel: "new-label", aborted: false })).toBe(
      false,
    );
    expect(shouldApplyAvailabilityResult({ requestedLabel: "maria-nails", currentLabel: "maria-nails", aborted: true })).toBe(
      false,
    );
  });
});

describe("isAbortError", () => {
  it("detects abort errors without treating them as availability failures", () => {
    expect(isAbortError(new DOMException("Aborted", "AbortError"))).toBe(true);
    expect(isAbortError(new Error("network"))).toBe(false);
  });
});

describe("resolveAvailabilityView", () => {
  it("treats the bound workspace label as available without a remote check", () => {
    expect(
      resolveAvailabilityView({
        valid: true,
        ownLabel: true,
        sanitized: "maria-nails",
        remote: null,
        fetchErrorLabel: null,
      }),
    ).toEqual({ kind: "result", dto: { available: true, reason: "ok" } });
  });

  it("is checking until a result for the current sanitized label arrives", () => {
    expect(
      resolveAvailabilityView({
        valid: true,
        ownLabel: false,
        sanitized: "maria-nails",
        remote: { label: "other", dto: { available: true, reason: "ok" } },
        fetchErrorLabel: null,
      }),
    ).toEqual({ kind: "checking" });
  });

  it("shows a retryable fetch error instead of reason invalid", () => {
    expect(
      resolveAvailabilityView({
        valid: true,
        ownLabel: false,
        sanitized: "maria-nails",
        remote: null,
        fetchErrorLabel: "maria-nails",
      }),
    ).toEqual({ kind: "fetchError" });
  });

  it("uses the remote dto when the label matches", () => {
    expect(
      resolveAvailabilityView({
        valid: true,
        ownLabel: false,
        sanitized: "maria-nails",
        remote: { label: "maria-nails", dto: { available: false, reason: "taken" } },
        fetchErrorLabel: null,
      }),
    ).toEqual({ kind: "result", dto: { available: false, reason: "taken" } });
  });
});
