import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { shouldPauseAvailabilityPoll } from "./availabilityPoll";

describe("shouldPauseAvailabilityPoll", () => {
  it("pauses on ApiRequestError status 429", () => {
    expect(shouldPauseAvailabilityPoll(new ApiRequestError("slow", 429, "RATE_LIMITED", 12))).toBe(true);
  });

  it("does not pause on other statuses or plain errors", () => {
    expect(shouldPauseAvailabilityPoll(new ApiRequestError("gone", 409, "SLOT_GONE"))).toBe(false);
    expect(shouldPauseAvailabilityPoll(new Error("availability_failed:500"))).toBe(false);
    expect(shouldPauseAvailabilityPoll(undefined)).toBe(false);
  });
});
