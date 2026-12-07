import { describe, expect, it } from "vitest";
import { formatPhoneForDisplay, telHref } from "./callLink";

describe("telHref", () => {
  it("builds a tel link from Czech mobile writings", () => {
    expect(telHref("+420731484879")).toBe("tel:+420731484879");
    expect(telHref("731 484 879")).toBe("tel:+420731484879");
  });

  it("returns null for junk", () => {
    expect(telHref("not-a-phone")).toBeNull();
  });
});

describe("formatPhoneForDisplay", () => {
  it("groups Czech mobiles in threes", () => {
    expect(formatPhoneForDisplay("+420731484879")).toBe("+420 731 484 879");
  });
});
