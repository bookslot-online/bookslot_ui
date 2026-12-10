import { describe, expect, it } from "vitest";
import {
  claimOutcomeFromApiError,
  claimOutcomeFromPublicStatus,
  fillClaimTemplate,
  shouldAttemptClaim,
} from "./claimScreen";

describe("fillClaimTemplate", () => {
  it("fills title, host, and date", () => {
    expect(fillClaimTemplate("Claim {title}", { title: "Maria" })).toBe("Claim Maria");
    expect(fillClaimTemplate("{host}.bookslot.online is ready", { host: "marianails" })).toBe(
      "marianails.bookslot.online is ready",
    );
    expect(fillClaimTemplate("until {date}", { date: "12 Dec" })).toBe("until 12 Dec");
  });
});

describe("claimOutcomeFromPublicStatus", () => {
  it("maps inspect statuses", () => {
    expect(claimOutcomeFromPublicStatus("UNCLAIMED")).toBe("unclaimed");
    expect(claimOutcomeFromPublicStatus("CLAIMED")).toBe("claimed");
    expect(claimOutcomeFromPublicStatus("EXPIRED")).toBe("expired");
    expect(claimOutcomeFromPublicStatus("INVALID")).toBe("invalid");
    expect(claimOutcomeFromPublicStatus("")).toBe("invalid");
  });
});

describe("shouldAttemptClaim", () => {
  it("POSTs only the already-claimed bounce; unclaimed waits for owner consent", () => {
    expect(shouldAttemptClaim("UNCLAIMED", true)).toBe(false);
    expect(shouldAttemptClaim("CLAIMED", true)).toBe(true);
    expect(shouldAttemptClaim("UNCLAIMED", false)).toBe(false);
    expect(shouldAttemptClaim("EXPIRED", true)).toBe(false);
    expect(shouldAttemptClaim("INVALID", true)).toBe(false);
  });
});

describe("claimOutcomeFromApiError", () => {
  it("maps claim POST error codes", () => {
    expect(claimOutcomeFromApiError("token_expired", 400, "")).toBe("expired");
    expect(claimOutcomeFromApiError("token_invalid", 400, "")).toBe("invalid");
    expect(claimOutcomeFromApiError("already_claimed", 409, "")).toBe("claimed");
    expect(claimOutcomeFromApiError("workspace_already_exists", 409, "")).toBe("already_owned");
    expect(claimOutcomeFromApiError("claim_forbidden_for_admin", 403, "")).toBe("already_owned");
    expect(claimOutcomeFromApiError("content_responsibility_required", 400, "")).toBe("unclaimed");
  });
});
