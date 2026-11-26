import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));

vi.mock("@/lib/api", () => ({ fetchJSON }));

import {
  disableMfa,
  fetchMfaStatus,
  shouldShowEnableTotp,
  startTotpSetup,
  verifyTotpSetup,
} from "./mfaApi";

describe("shouldShowEnableTotp", () => {
  it("hides enable TOTP until status loaded successfully", () => {
    expect(shouldShowEnableTotp(undefined)).toBe(false);
    expect(shouldShowEnableTotp(null)).toBe(false);
  });

  it("shows enable TOTP only when status is loaded and MFA is off", () => {
    expect(shouldShowEnableTotp({ enabled: false })).toBe(true);
    expect(shouldShowEnableTotp({ enabled: true, method: "TOTP" })).toBe(false);
  });
});

describe("mfaApi", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue({});
  });

  it("skips 401 logout on status, setup, verify, and disable", async () => {
    await fetchMfaStatus();
    await startTotpSetup();
    await verifyTotpSetup("123456");
    await disableMfa("123456");

    expect(fetchJSON.mock.calls.map((call) => [String(call[0]), call[1]?.method, call[2]])).toEqual([
      [expect.stringMatching(/\/api\/v1\/mfa\/status$/), undefined, true],
      [expect.stringMatching(/\/api\/v1\/mfa\/totp\/setup$/), "POST", true],
      [expect.stringMatching(/\/api\/v1\/mfa\/totp\/verify$/), "POST", true],
      [expect.stringMatching(/\/api\/v1\/mfa\/disable$/), "POST", true],
    ]);
  });
});
