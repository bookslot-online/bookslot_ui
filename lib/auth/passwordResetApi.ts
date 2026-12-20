import { ApiRequestError, apiSessionInit, prepareApiSession } from "@/lib/api";
import { attachCaptchaToken } from "@/lib/auth/loginCaptcha";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

async function throwIfNotOk(res: Response): Promise<void> {
  if (res.ok) return;
  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    errorCode?: string;
    retryAfterSeconds?: number;
  };
  const retryAfterHeader = res.headers.get("Retry-After");
  const retryAfterSeconds =
    typeof data.retryAfterSeconds === "number" && Number.isFinite(data.retryAfterSeconds)
      ? Math.max(1, Math.ceil(data.retryAfterSeconds))
      : retryAfterHeader && Number.isFinite(Number(retryAfterHeader))
        ? Math.max(1, Math.ceil(Number(retryAfterHeader)))
        : undefined;
  throw new ApiRequestError(data.message || "password_reset_failed", res.status, data.errorCode, retryAfterSeconds);
}

export async function requestPasswordReset(email: string, captchaToken?: string): Promise<void> {
  const res = await fetch(
    `${API_BASE}/api/auth/password-reset/request`,
    apiSessionInit({
      method: "POST",
      body: JSON.stringify(attachCaptchaToken({ email: email.trim().toLowerCase() }, captchaToken)),
    }),
  );
  await throwIfNotOk(res);
}

export async function confirmPasswordReset(token: string, password: string): Promise<void> {
  const url = `${API_BASE}/api/auth/password-reset/confirm`;
  const res = await fetch(
    url,
    await prepareApiSession(url, {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),
  );
  await throwIfNotOk(res);
}
