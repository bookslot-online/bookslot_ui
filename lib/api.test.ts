import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { clearAllAuthSessions } = vi.hoisted(() => ({
  clearAllAuthSessions: vi.fn(),
}));

vi.mock("@/lib/auth/authSession", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/authSession")>();
  return { ...actual, clearAllAuthSessions };
});

import { ApiRequestError, fetchJSON } from "./api";

function mockResponse(init: {
  status: number;
  ok: boolean;
  text: () => Promise<string>;
  headers: { get: () => string | null };
}): Response {
  return init as unknown as Response;
}

function json401(): Response {
  return mockResponse({
    status: 401,
    ok: false,
    text: async () => "Unauthorized",
    headers: { get: () => "text/plain" },
  });
}

describe("fetchJSON", () => {
  beforeEach(() => {
    clearAllAuthSessions.mockReset();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => json401()),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("treats 401 as an error without clearing the session when skipAuthRedirect is true", async () => {
    await expect(fetchJSON("/api/v1/users/me", undefined, true)).rejects.toBeInstanceOf(ApiRequestError);
    expect(clearAllAuthSessions).not.toHaveBeenCalled();
  });

  it("uses the API message field instead of raw JSON on error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockResponse({
          status: 413,
          ok: false,
          text: async () =>
            JSON.stringify({ message: "Image is too large. Maximum size is 20 MB.", errorCode: "FILE_TOO_LARGE" }),
          headers: { get: () => "application/json" },
        }),
      ),
    );
    await expect(fetchJSON("/upload")).rejects.toMatchObject({
      message: "Image is too large. Maximum size is 20 MB.",
      status: 413,
    });
  });

  it("parses errorCode from JSON error bodies", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockResponse({
          status: 409,
          ok: false,
          text: async () =>
            JSON.stringify({
              message: "Choose how to update translations.",
              errorCode: "TRANSLATION_POLICY_REQUIRED",
            }),
          headers: { get: () => "application/json" },
        }),
      ),
    );
    await expect(fetchJSON("/api/v1/bookslot/admin/workspaces/ws")).rejects.toMatchObject({
      message: "Choose how to update translations.",
      status: 409,
      errorCode: "TRANSLATION_POLICY_REQUIRED",
    });
  });

  it("parses retryAfterSeconds from JSON error bodies", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockResponse({
          status: 429,
          ok: false,
          text: async () =>
            JSON.stringify({
              message: "Too many login attempts. Try again later.",
              errorCode: "AUTH_LOGIN_LOCKED",
              retryAfterSeconds: 899,
            }),
          headers: { get: () => "application/json" },
        }),
      ),
    );
    await expect(fetchJSON("/api/auth/login")).rejects.toMatchObject({
      status: 429,
      errorCode: "AUTH_LOGIN_LOCKED",
      retryAfterSeconds: 899,
    });
  });

  it("sends credentials and no Authorization header", async () => {
    const fetchFn = vi.fn(async () =>
      mockResponse({
        status: 204,
        ok: true,
        text: async () => "",
        headers: { get: () => null },
      }),
    );
    vi.stubGlobal("fetch", fetchFn);
    await fetchJSON("/api/v1/users/me");
    expect(fetchFn.mock.calls[0]?.[1]).toMatchObject({ credentials: "include" });
    const headers = fetchFn.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it("copies XSRF-TOKEN onto mutating requests as X-XSRF-TOKEN", async () => {
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=plain-csrf; locale=uk" });
    const fetchFn = vi.fn(async () =>
      mockResponse({
        status: 204,
        ok: true,
        text: async () => "",
        headers: { get: () => null },
      }),
    );
    vi.stubGlobal("fetch", fetchFn);
    await fetchJSON("/api/v1/users/me", { method: "PUT", body: "{}" });
    const headers = fetchFn.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers["X-XSRF-TOKEN"]).toBe("plain-csrf");
  });

  it("does not send X-XSRF-TOKEN on GET", async () => {
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=plain-csrf" });
    const fetchFn = vi.fn(async () =>
      mockResponse({
        status: 204,
        ok: true,
        text: async () => "",
        headers: { get: () => null },
      }),
    );
    vi.stubGlobal("fetch", fetchFn);
    await fetchJSON("/api/v1/users/me");
    const headers = fetchFn.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers["X-XSRF-TOKEN"]).toBeUndefined();
  });
});
