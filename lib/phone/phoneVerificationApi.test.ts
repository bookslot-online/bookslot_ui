import { describe, expect, it } from "vitest";
import { isValidPhoneNumber, normalizePhoneInput } from "./phoneVerificationApi";

describe("normalizePhoneInput Czech numbers", () => {
  it("keeps +420 mobile E.164", () => {
    expect(normalizePhoneInput("+420723140416")).toBe("+420723140416");
    expect(normalizePhoneInput("+420 723 140 416")).toBe("+420723140416");
    expect(normalizePhoneInput("420723140416")).toBe("+420723140416");
  });

  it("treats national Czech mobile as +420", () => {
    expect(normalizePhoneInput("723140416")).toBe("+420723140416");
    expect(normalizePhoneInput("723 140 416")).toBe("+420723140416");
    expect(normalizePhoneInput("0723140416")).toBe("+420723140416");
    expect(normalizePhoneInput("+723140416")).toBe("+420723140416");
  });

  it("leaves other country numbers as E.164", () => {
    expect(normalizePhoneInput("+380501112233")).toBe("+380501112233");
    expect(normalizePhoneInput("380 50 111 22 33")).toBe("+380501112233");
  });
});

describe("isValidPhoneNumber", () => {
  it("accepts both Czech writings of the same mobile", () => {
    expect(isValidPhoneNumber("+723140416")).toBe(true);
    expect(isValidPhoneNumber("+420723140416")).toBe(true);
    expect(isValidPhoneNumber("723140416")).toBe(true);
  });
});
