import { beforeEach, describe, expect, it, vi } from "vitest";

const { clearAllAuthSessions } = vi.hoisted(() => ({
  clearAllAuthSessions: vi.fn(),
}));

vi.mock("@/lib/auth/authSession", () => ({
  clearAllAuthSessions,
  getBearerToken: () => "tok",
}));

import { ApiRequestError, fetchJSON } from "./api";

function json401(): Response {
  return {
    status: 401,
    ok: false,
    text: async () => "Unauthorized",
    headers: { get: () => "text/plain" },
  } as Response;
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
      vi.fn(async () => ({
        status: 413,
        ok: false,
        text: async () =>
          JSON.stringify({ message: "Image is too large. Maximum size is 20 MB.", errorCode: "FILE_TOO_LARGE" }),
        headers: { get: () => "application/json" },
      })),
    );
    await expect(fetchJSON("/upload")).rejects.toMatchObject({
      message: "Image is too large. Maximum size is 20 MB.",
      status: 413,
    });
  });

  it("parses errorCode from JSON error bodies", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        status: 409,
        ok: false,
        text: async () =>
          JSON.stringify({
            message: "Choose how to update translations.",
            errorCode: "TRANSLATION_POLICY_REQUIRED",
          }),
        headers: { get: () => "application/json" },
      })),
    );
    await expect(fetchJSON("/api/v1/bookslot/admin/workspaces/ws")).rejects.toMatchObject({
      message: "Choose how to update translations.",
      status: 409,
      errorCode: "TRANSLATION_POLICY_REQUIRED",
    });
  });
});
