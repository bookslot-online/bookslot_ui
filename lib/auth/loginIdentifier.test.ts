import { describe, expect, it } from "vitest";
import { loginRequestBody } from "./loginIdentifier";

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
  });

  it("rejects a bare username", () => {
    expect(loginRequestBody("oksana", "secret")).toBeNull();
  });
});
