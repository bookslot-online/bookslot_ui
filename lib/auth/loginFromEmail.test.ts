import { describe, expect, it } from "vitest";
import { loginFromEmail } from "./loginFromEmail";

describe("loginFromEmail", () => {
  it("uses the sanitized local-part of the email", () => {
    expect(loginFromEmail("Maria.Nails+studio@gmail.com")).toBe("maria.nailsstudio");
  });

  it("falls back when the local-part is empty", () => {
    expect(loginFromEmail("@gmail.com")).toBe("user");
  });
});
