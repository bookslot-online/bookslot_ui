import { describe, expect, it } from "vitest";
import { skippedPhoneVerificationResult } from "./skippedPhoneVerification";

describe("skippedPhoneVerificationResult", () => {
  it("completes Sequential skip with empty phone and empty phone token", () => {
    expect(skippedPhoneVerificationResult("email-tok")).toEqual({
      emailVerificationToken: "email-tok",
      phoneVerificationToken: "",
      phone: "",
    });
  });
});
