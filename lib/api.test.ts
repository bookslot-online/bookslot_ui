import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { clearAllAuthSessions } = vi.hoisted(() => ({
  clearAllAuthSessions: vi.fn(),
}));

vi.mock("@/lib/auth/authSession", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/authSession")>();
  return { ...actual, clearAllAuthSessions };
});

import { ApiRequestError, fetchJSON, isAuthRedirectError } from "./api";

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

  it("redirects to /auth/login on 401 and does not throw Error('Unauthorized')", async () => {
    const locationReplace = vi.fn();
    vi.stubGlobal("window", {
      location: { pathname: "/admin/calendar", replace: locationReplace },
      dispatchEvent: vi.fn(),
    });
    await expect(fetchJSON("/api/v1/bookslot/admin/reservations")).rejects.toMatchObject({
      name: "AuthRedirectError",
    });
    expect(locationReplace).toHaveBeenCalledWith("/auth/login");
    expect(clearAllAuthSessions).toHaveBeenCalled();
  });

  it("isAuthRedirectError is true only for the redirect sentinel", async () => {
    expect(isAuthRedirectError(new Error("Unauthorized"))).toBe(false);
    expect(isAuthRedirectError(Object.assign(new Error("AUTH_REDIRECT"), { name: "AuthRedirectError" }))).toBe(true);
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

  it("does not surface Cloudflare challenge HTML as the API error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockResponse({
          status: 403,
          ok: false,
          text: async () =>
            `<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title></head><body>Enable JavaScript and cookies to continue</body></html>`,
          headers: { get: () => "text/html; charset=UTF-8" },
        }),
      ),
    );
    await expect(fetchJSON("/api/v1/bookslot/admin/workspaces/ws/translations/run")).rejects.toMatchObject({
      status: 403,
      message: "HTTP 403",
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

  it("seeds XSRF-TOKEN via GET /api/v1/users/me before the first protected mutation", async () => {
    let cookie = "";
    vi.stubGlobal("document", {
      get cookie() {
        return cookie;
      },
      set cookie(value: string) {
        cookie = value;
      },
    });
    const fetchFn = vi.fn(async (url: string, init?: RequestInit) => {
      if (url === "/api/v1/users/me" && (!init?.method || init.method === "GET")) {
        cookie = "XSRF-TOKEN=seeded-csrf";
        return mockResponse({
          status: 401,
          ok: false,
          text: async () => "Unauthorized",
          headers: { get: () => "text/plain" },
        });
      }
      return mockResponse({
        status: 204,
        ok: true,
        text: async () => "",
        headers: { get: () => null },
      });
    });
    vi.stubGlobal("fetch", fetchFn);
    const locationReplace = vi.fn();
    vi.stubGlobal("window", { location: { replace: locationReplace }, dispatchEvent: vi.fn() });

    await fetchJSON("/api/v1/bookslot/admin/workspaces/ws", { method: "PUT", body: "{}" });

    expect(fetchFn.mock.calls[0]?.[0]).toBe("/api/v1/users/me");
    expect(fetchFn.mock.calls[0]?.[1]).toMatchObject({ method: "GET", credentials: "include" });
    expect(fetchFn.mock.calls[1]?.[0]).toBe("/api/v1/bookslot/admin/workspaces/ws");
    const headers = fetchFn.mock.calls[1]?.[1]?.headers as Record<string, string>;
    expect(headers["X-XSRF-TOKEN"]).toBe("seeded-csrf");
    expect(headers.Authorization).toBeUndefined();
    expect(locationReplace).not.toHaveBeenCalled();
  });

  it("does not seed CSRF before ignored auth POSTs", async () => {
    vi.stubGlobal("document", { cookie: "" });
    const fetchFn = vi.fn(async () =>
      mockResponse({
        status: 204,
        ok: true,
        text: async () => "",
        headers: { get: () => null },
      }),
    );
    vi.stubGlobal("fetch", fetchFn);

    await fetchJSON("/api/auth/login", { method: "POST", body: "{}" });
    await fetchJSON("/api/auth/register", { method: "POST", body: "{}" });
    await fetchJSON("/api/auth/email-verification/send", { method: "POST", body: "{}" });
    await fetchJSON("/api/auth/phone-verification/send", { method: "POST", body: "{}" });
    await fetchJSON("/api/auth/password-reset/request", { method: "POST", body: "{}" });
    await fetchJSON("/api/auth/oauth/google/start", { method: "POST", body: "{}" });
    await fetchJSON("/api/auth/logout", { method: "POST", body: "{}" });
    await fetchJSON("/api/v1/stripe/webhook", { method: "POST", body: "{}" });

    expect(fetchFn).toHaveBeenCalledTimes(8);
    for (const call of fetchFn.mock.calls) {
      expect(call[0]).not.toBe("/api/v1/users/me");
      const headers = call[1]?.headers as Record<string, string>;
      expect(headers["X-XSRF-TOKEN"]).toBeUndefined();
    }
  });

  it("does not redirect to account settings on 403 MFA_REQUIRED", async () => {
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=plain-csrf" });
    const locationReplace = vi.fn();
    vi.stubGlobal("window", {
      location: { pathname: "/admin/calendar", replace: locationReplace },
      dispatchEvent: vi.fn(),
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockResponse({
          status: 403,
          ok: false,
          text: async () =>
            JSON.stringify({
              error: "MFA_REQUIRED",
              errorCode: "MFA_REQUIRED",
              message: "Multi-factor authentication is required",
            }),
          headers: { get: () => "application/json" },
        }),
      ),
    );

    await expect(fetchJSON("/api/v1/bookslot/admin/workspaces")).rejects.toMatchObject({
      status: 403,
      errorCode: "MFA_REQUIRED",
    });
    expect(locationReplace).not.toHaveBeenCalled();
  });

  it("does not bounce platform sites to Account on 403 MFA_REQUIRED", async () => {
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=plain-csrf" });
    const locationReplace = vi.fn();
    vi.stubGlobal("window", {
      location: { pathname: "/admin/platform/sites", replace: locationReplace },
      dispatchEvent: vi.fn(),
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockResponse({
          status: 403,
          ok: false,
          text: async () =>
            JSON.stringify({
              error: "MFA_REQUIRED",
              errorCode: "MFA_REQUIRED",
              message: "Multi-factor authentication is required",
            }),
          headers: { get: () => "application/json" },
        }),
      ),
    );

    await expect(fetchJSON("/api/v1/bookslot/platform/workspaces")).rejects.toMatchObject({
      status: 403,
      errorCode: "MFA_REQUIRED",
    });
    expect(locationReplace).not.toHaveBeenCalled();
  });

  it("does not GET /users/me when XSRF-TOKEN is already present", async () => {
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
    await fetchJSON("/api/auth/logout", { method: "POST", body: "{}" });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0]?.[0]).toBe("/api/auth/logout");
  });
});
