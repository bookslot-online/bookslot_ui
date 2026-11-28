import { describe, expect, it } from "vitest";
import {
  assessPasswordRequirements,
  passwordMeetsPolicy,
  unmetPasswordRequirementIds,
} from "./passwordPolicy";

describe("passwordMeetsPolicy", () => {
  it("accepts passwords that meet all rules", () => {
    expect(passwordMeetsPolicy("Password1!")).toBe(true);
  });

  it("rejects short passwords", () => {
    expect(passwordMeetsPolicy("Pass1!")).toBe(false);
    expect(assessPasswordRequirements("Pass1!").minLength).toBe(false);
  });

  it("requires uppercase, digit, and special character", () => {
    expect(assessPasswordRequirements("password1!").uppercase).toBe(false);
    expect(assessPasswordRequirements("Password!").digit).toBe(false);
    expect(assessPasswordRequirements("Password1").special).toBe(false);
  });

  it("lists unmet requirement ids in stable order", () => {
    expect(unmetPasswordRequirementIds("Password1")).toEqual(["special"]);
    expect(unmetPasswordRequirementIds("pass")).toEqual(["minLength", "uppercase", "digit", "special"]);
  });
});