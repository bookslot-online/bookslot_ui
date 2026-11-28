import { describe, expect, it } from "vitest";
import { billingCheckoutUrls, billingPortalReturnUrl } from "./billingApi";

describe("billingCheckoutUrls", () => {
  it("joins origin with success and cancel query flags", () => {
    expect(billingCheckoutUrls("https://bookslot.online")).toEqual({
      successUrl: "https://bookslot.online/admin/billing?checkout=success",
      cancelUrl: "https://bookslot.online/admin/billing?checkout=cancel",
    });
  });
});

describe("billingPortalReturnUrl", () => {
  it("returns the billing page on the same origin", () => {
    expect(billingPortalReturnUrl("http://localhost:3000")).toBe("http://localhost:3000/admin/billing");
  });
});
