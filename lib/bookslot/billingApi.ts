import { fetchJSON } from "@/lib/api";
import { apiUrl } from "@/lib/apiBase";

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

function adminBillingUrl(path: string, workspaceId: string): string {
  const u = apiUrl(path);
  const id = workspaceId.trim();
  if (id) u.searchParams.set("workspaceId", id);
  return u.toString();
}

export async function fetchAdminBilling(workspaceId: string): Promise<BookslotBillingDto> {
  return fetchJSON<BookslotBillingDto>(adminBillingUrl("/api/v1/bookslot/admin/billing", workspaceId));
}

export async function createBillingCheckout(
  successUrl: string,
  cancelUrl: string,
  workspaceId: string,
): Promise<{ url: string }> {
  return fetchJSON<{ url: string }>(adminBillingUrl("/api/v1/bookslot/admin/billing/checkout", workspaceId), {
    method: "POST",
    body: JSON.stringify({ successUrl, cancelUrl }),
  });
}

export async function createBillingPortal(returnUrl: string, workspaceId: string): Promise<{ url: string }> {
  return fetchJSON<{ url: string }>(adminBillingUrl("/api/v1/bookslot/admin/billing/portal", workspaceId), {
    method: "POST",
    body: JSON.stringify({ returnUrl }),
  });
}
