import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));

vi.mock("@/lib/api", () => ({ fetchJSON }));

import {
  billingCheckoutUrls,
  billingPortalReturnUrl,
  createBillingCheckout,
  createBillingPortal,
  fetchAdminBilling,
} from "./billingApi";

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

describe("admin billing workspace query", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue({ workspaceId: "ws_katka-nails-cz" });
  });

  it("passes the impersonated tenant workspaceId on get, checkout, and portal", async () => {
    await fetchAdminBilling("ws_katka-nails-cz");
    await createBillingCheckout(
      "https://bookslot.online/admin/billing?checkout=success",
      "https://bookslot.online/admin/billing?checkout=cancel",
      "ws_katka-nails-cz",
    );
    await createBillingPortal("https://bookslot.online/admin/billing", "katka-nails-cz");

    expect(String(fetchJSON.mock.calls[0][0])).toMatch(
      /\/api\/v1\/bookslot\/admin\/billing\?workspaceId=ws_katka-nails-cz$/,
    );
    expect(String(fetchJSON.mock.calls[1][0])).toMatch(
      /\/api\/v1\/bookslot\/admin\/billing\/checkout\?workspaceId=ws_katka-nails-cz$/,
    );
    expect(String(fetchJSON.mock.calls[2][0])).toMatch(
      /\/api\/v1\/bookslot\/admin\/billing\/portal\?workspaceId=katka-nails-cz$/,
    );
  });
});
