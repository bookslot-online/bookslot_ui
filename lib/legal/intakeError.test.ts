import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { authLockMessage } from "@/lib/auth/authHttpError";
import { intakeError } from "./intakeError";

const RATE = "Too many requests. Try again in {time}.";
const REQUIRED = "required";
const GENERIC = "generic";

describe("intakeError", () => {
  it("interpolates {time} when the error is classified as a lock", () => {
    const err = new ApiRequestError("slow down", 429, "RATE_LIMITED", 40);
    expect(intakeError(err, RATE, REQUIRED, GENERIC)).toBe(authLockMessage(RATE, 40));
  });

  it("returns required for 400", () => {
    expect(intakeError(new ApiRequestError("bad", 400), RATE, REQUIRED, GENERIC)).toBe(REQUIRED);
  });

  it("returns generic for other failures", () => {
    expect(intakeError(new Error("boom"), RATE, REQUIRED, GENERIC)).toBe(GENERIC);
  });
});
