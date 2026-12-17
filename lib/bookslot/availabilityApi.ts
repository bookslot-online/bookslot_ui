import { ApiRequestError } from "@/lib/api";
import { parseRetryAfterSeconds } from "@/lib/auth/authHttpError";
import { apiUrl } from "@/lib/apiBase";

export type PublicSlot = {
  localTime: string;
  startsAt: string;
};

export type PublicAvailability = {
  slotsByDate: Record<string, PublicSlot[]>;
};

export async function fetchPublicAvailability(params: {
  workspaceId: string;
  treatmentId: string;
  from: string;
  to: string;
  durationMinutes?: number;
}): Promise<PublicAvailability> {
  const u = apiUrl("/api/v1/bookslot/public/availability");
  u.searchParams.set("workspaceId", params.workspaceId);
  u.searchParams.set("treatmentId", params.treatmentId);
  u.searchParams.set("from", params.from);
  u.searchParams.set("to", params.to);
  if (params.durationMinutes != null) {
    u.searchParams.set("durationMinutes", String(params.durationMinutes));
  }
  const res = await fetch(u.toString(), { cache: "no-store" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let message = text || `availability_failed:${res.status}`;
    let errorCode: string | undefined;
    let retryAfterSeconds: number | undefined;
    try {
      const json = JSON.parse(text) as {
        message?: string;
        errorCode?: string;
        retryAfterSeconds?: unknown;
      };
      if (typeof json.message === "string" && json.message.trim()) message = json.message;
      if (typeof json.errorCode === "string" && json.errorCode.trim()) errorCode = json.errorCode.trim();
      retryAfterSeconds = parseRetryAfterSeconds(json.retryAfterSeconds, res.headers.get("Retry-After"));
    } catch {
      retryAfterSeconds = parseRetryAfterSeconds(undefined, res.headers.get("Retry-After"));
    }
    throw new ApiRequestError(message, res.status, errorCode, retryAfterSeconds);
  }
  return res.json() as Promise<PublicAvailability>;
}
