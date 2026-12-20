import { afterEach, describe, expect, it, vi } from "vitest";
import { requestPasswordReset } from "./passwordResetApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("requestPasswordReset", () => {
  it("attaches captchaToken on reset request", async () => {
    const fetchFn = vi.fn(async () => new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchFn);
    await requestPasswordReset("user@example.com", "turnstile-reset");
    const init = fetchFn.mock.calls[0]?.[1] as { body?: string };
    expect(JSON.parse(init.body ?? "{}")).toEqual({
      email: "user@example.com",
      captchaToken: "turnstile-reset",
    });
  });
});
