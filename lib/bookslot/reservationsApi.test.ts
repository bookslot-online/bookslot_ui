import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { requestReservation } from "./reservationsApi";

const body = {
  workspaceId: "ws",
  treatmentId: "tr",
  startsAt: "2026-12-10T10:00:00",
  guestGivenName: "Ada",
  guestFamilyName: "Lovelace",
  guestPhone: "+420723140416",
  visitorLocale: "en",
  guestConsentAt: "2026-12-10T09:00:00.000Z",
};

describe("requestReservation", () => {
  beforeEach(() => {
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=test-csrf" });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts an optional Instagram handle", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ id: "rsv_1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await requestReservation({ ...body, guestInstagramHandle: "@velvet.nails" });
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
      guestInstagramHandle: "@velvet.nails",
    });
  });

  it("throws ApiRequestError with retryAfter on 429", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ errorCode: "RATE_LIMITED", retryAfterSeconds: 12, message: "slow" }), {
            status: 429,
            headers: { "Retry-After": "20" },
          }),
      ),
    );
    await expect(requestReservation(body)).rejects.toBeInstanceOf(ApiRequestError);
    await expect(requestReservation(body)).rejects.toMatchObject({
      status: 429,
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 12,
    });
  });

  it("throws slot_conflict for 409", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ reason: "slot_conflict" }), { status: 409 })),
    );
    await expect(requestReservation(body)).rejects.toMatchObject({ message: "slot_conflict" });
  });

  it("posts bookingAnswers with the request body", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            id: "r1",
            workspaceId: "ws",
            startsAt: body.startsAt,
            status: "PENDING",
          }),
          { status: 200 },
        ),
    );
    vi.stubGlobal("fetch", fetchMock);
    await requestReservation({
      ...body,
      bookingAnswers: [{ questionId: "q1", answer: "Yes" }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const sent = JSON.parse((fetchMock.mock.calls[0]?.[1] as RequestInit).body as string);
    expect(sent.bookingAnswers).toEqual([{ questionId: "q1", answer: "Yes" }]);
  });

  it("posts optionId when provided", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ id: "r1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await requestReservation({ ...body, optionId: "len3" });
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(init.body))).toMatchObject({ optionId: "len3" });
  });

  it("posts durationMinutes when provided", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ id: "r1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await requestReservation({ ...body, durationMinutes: 90 });
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(init.body))).toMatchObject({ durationMinutes: 90 });
  });
});
