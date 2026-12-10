import { beforeEach, describe, expect, it, vi } from "vitest";

const { clearAllAuthSessions } = vi.hoisted(() => ({
  clearAllAuthSessions: vi.fn(),
}));

vi.mock("@/lib/auth/authSession", () => ({
  clearAllAuthSessions,
  getBearerToken: () => "tok",
}));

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
});
