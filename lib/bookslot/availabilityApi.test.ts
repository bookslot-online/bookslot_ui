import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { fetchPublicAvailability } from "./availabilityApi";

const params = {
  workspaceId: "ws",
  treatmentId: "tr",
  from: "2026-12-10",
  to: "2026-12-24",
};

describe("fetchPublicAvailability", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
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
    await expect(fetchPublicAvailability(params)).rejects.toBeInstanceOf(ApiRequestError);
    await expect(fetchPublicAvailability(params)).rejects.toMatchObject({
      status: 429,
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 12,
    });
  });

  it("parses Retry-After when the body omits retryAfterSeconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ errorCode: "RATE_LIMITED", message: "slow" }), {
            status: 429,
            headers: { "Retry-After": "40" },
          }),
      ),
    );
    await expect(fetchPublicAvailability(params)).rejects.toMatchObject({
      status: 429,
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 40,
    });
  });

  it("appends durationMinutes when provided", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ slotsByDate: {} }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await fetchPublicAvailability({ ...params, durationMinutes: 90 });
    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).toContain("durationMinutes=90");
  });

  it("omits durationMinutes when not provided", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ slotsByDate: {} }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await fetchPublicAvailability(params);
    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).not.toContain("durationMinutes");
  });
});
