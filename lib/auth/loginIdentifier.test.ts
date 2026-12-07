import { describe, expect, it } from "vitest";
import { identifierInputMode, loginRequestBody } from "./loginIdentifier";

describe("identifierInputMode", () => {
  it("defaults to text for empty or email-like values", () => {
    expect(identifierInputMode("")).toBe("text");
    expect(identifierInputMode("  ")).toBe("text");
    expect(identifierInputMode("owner@studio.com")).toBe("text");
    expect(identifierInputMode("bookslot_owner")).toBe("text");
  });

  it("switches to tel when the value looks like digits or a leading plus", () => {
    expect(identifierInputMode("+")).toBe("tel");
    expect(identifierInputMode("+420")).toBe("tel");
    expect(identifierInputMode("+420 731 484 878")).toBe("tel");
    expect(identifierInputMode("731484878")).toBe("tel");
    expect(identifierInputMode("(420) 731-484-878")).toBe("tel");
  });
});

describe("loginRequestBody", () => {
  it("sends email, never a username login", () => {
    expect(loginRequestBody("  Owner@Studio.com ", "secret")).toEqual({
      email: "owner@studio.com",
      password: "secret",
    });
  });

  it("sends E.164 phone when the identifier is a number", () => {
    expect(loginRequestBody("+420 731 484 878", "secret")).toEqual({
      phone: "+420731484878",
      password: "secret",
    });
    expect(loginRequestBody("723140416", "secret")).toEqual({
      phone: "+420723140416",
      password: "secret",
    });
    expect(loginRequestBody("+723140416", "secret")).toEqual({
      phone: "+420723140416",
      password: "secret",
    });
  });

  it("sends login when the identifier is a username", () => {
    expect(loginRequestBody("bookslot_owner", "secret")).toEqual({
      login: "bookslot_owner",
      password: "secret",
    });
  });

  it("rejects garbage identifiers", () => {
    expect(loginRequestBody("a", "secret")).toBeNull();
    expect(loginRequestBody("bad id!", "secret")).toBeNull();
  });
});
