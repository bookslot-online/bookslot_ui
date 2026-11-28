import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type BookslotBillingStatus =
  | "NONE"
  | "TRIAL"
  | "ACTIVE"
  | "PAST_DUE"
  | "CANCELED"
  | "UNPAID"
  | "COMPED";

export type BookslotBillingDto = {
  workspaceId: string;
  status: BookslotBillingStatus;
  storedStatus: BookslotBillingStatus;
  bookingsEnabled: boolean;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  checkoutConfigured: boolean;
  priceLabel: string | null;
  paymentsEnabled: boolean;
};

export function billingCheckoutUrls(origin: string): { successUrl: string; cancelUrl: string } {
  return {
    successUrl: `${origin}/admin/billing?checkout=success`,
    cancelUrl: `${origin}/admin/billing?checkout=cancel`,
  };
}

export function billingPortalReturnUrl(origin: string): string {
  return `${origin}/admin/billing`;
}

export async function fetchAdminBilling(): Promise<BookslotBillingDto> {
  return fetchJSON<BookslotBillingDto>(`${API_BASE}/api/v1/bookslot/admin/billing`);
}

export async function createBillingCheckout(
  successUrl: string,
  cancelUrl: string,
): Promise<{ url: string }> {
  return fetchJSON<{ url: string }>(`${API_BASE}/api/v1/bookslot/admin/billing/checkout`, {
    method: "POST",
    body: JSON.stringify({ successUrl, cancelUrl }),
  });
}

export async function createBillingPortal(returnUrl: string): Promise<{ url: string }> {
  return fetchJSON<{ url: string }>(`${API_BASE}/api/v1/bookslot/admin/billing/portal`, {
    method: "POST",
    body: JSON.stringify({ returnUrl }),
  });
}
