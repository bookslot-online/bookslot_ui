import { ApiRequestError, prepareApiSession } from "@/lib/api";
import { parseRetryAfterSeconds } from "@/lib/auth/authHttpError";
import { getApiBase } from "@/lib/apiBase";
import type { ReservationPublicDto } from "./types";

const API_BASE = getApiBase();

export type CreateReservationBody = {
  workspaceId: string;
  treatmentId: string;
  startsAt: string;
  guestGivenName: string;
  guestFamilyName: string;
  guestPhone: string;
  guestInstagramHandle?: string;
  visitorLocale: string;
  guestConsentAt: string;
  bookingAnswers?: { questionId: string; answer: string }[];
  durationMinutes?: number;
  optionId?: string;
};

export async function requestReservation(body: CreateReservationBody): Promise<ReservationPublicDto> {
  const url = `${API_BASE}/api/v1/bookslot/public/reservations:request`;
  const res = await fetch(
    url,
    await prepareApiSession(url, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let reason = text;
    let errorCode: string | undefined;
    let retryAfterSeconds: number | undefined;
    try {
      const json = JSON.parse(text) as {
        reason?: string;
        message?: string;
        errorCode?: string;
        error?: string;
        retryAfterSeconds?: unknown;
      };
      reason = json.reason ?? json.message ?? text;
      errorCode =
        typeof json.errorCode === "string" && json.errorCode.trim()
          ? json.errorCode.trim()
          : typeof json.error === "string" && json.error.trim()
            ? json.error.trim()
            : undefined;
      retryAfterSeconds = parseRetryAfterSeconds(json.retryAfterSeconds, res.headers.get("Retry-After"));
    } catch {
      retryAfterSeconds = parseRetryAfterSeconds(undefined, res.headers.get("Retry-After"));
    }
    if (res.status === 409 || /slot_conflict/i.test(reason)) {
      throw new Error("slot_conflict");
    }
    throw new ApiRequestError(
      reason || `reservation_failed:${res.status}`,
      res.status,
      errorCode,
      retryAfterSeconds,
    );
  }
  return res.json();
}