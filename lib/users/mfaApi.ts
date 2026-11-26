import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

/** Keep the admin session on 401; surface errors in the security form instead. */
const SKIP_AUTH_REDIRECT = true;

export type MfaStatus = {
  enabled: boolean;
  method?: string | null;
  recoveryCodesRemaining?: number | null;
};

export type TotpSetup = { secret: string; otpauthUrl: string };

export function shouldShowEnableTotp(status: MfaStatus | undefined | null): boolean {
  return Boolean(status && !status.enabled);
}

export async function fetchMfaStatus(): Promise<MfaStatus> {
  return fetchJSON<MfaStatus>(`${API_BASE}/api/v1/mfa/status`, undefined, SKIP_AUTH_REDIRECT);
}

export async function startTotpSetup(): Promise<TotpSetup> {
  return fetchJSON<TotpSetup>(
    `${API_BASE}/api/v1/mfa/totp/setup`,
    { method: "POST" },
    SKIP_AUTH_REDIRECT,
  );
}

export async function verifyTotpSetup(code: string): Promise<{ recoveryCodes?: string[] }> {
  return fetchJSON<{ recoveryCodes?: string[] }>(
    `${API_BASE}/api/v1/mfa/totp/verify`,
    {
      method: "POST",
      body: JSON.stringify({ code }),
    },
    SKIP_AUTH_REDIRECT,
  );
}

export async function disableMfa(code: string): Promise<void> {
  await fetchJSON(
    `${API_BASE}/api/v1/mfa/disable`,
    {
      method: "POST",
      body: JSON.stringify({ code }),
    },
    SKIP_AUTH_REDIRECT,
  );
}
