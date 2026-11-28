import { describe, expect, it } from "vitest";
import { adminRouteAuthFailure } from "./adminRouteAccess";

function tokenWith(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `eyJhbGciOiJub25lIn0.${body}.sig`;
}

const now = 1_700_000_000_000;

describe("adminRouteAuthFailure", () => {
  it("allows a salon owner whose JWT has no profileSetupComplete (email-only signup)", () => {
    const token = tokenWith({
      exp: Math.floor(now / 1000) + 3600,
      roles: ["USER", "SALON_OWNER"],
      passwordCredentialsEnabled: true,
      profileSetupComplete: false,
    });
    expect(adminRouteAuthFailure(token, now)).toBeNull();
  });

  it("sends expired or missing tokens to login", () => {
    expect(adminRouteAuthFailure(null, now)).toBe("unauthenticated");
    const expired = tokenWith({
      exp: Math.floor(now / 1000) - 60,
      roles: ["SALON_OWNER"],
      passwordCredentialsEnabled: true,
      profileSetupComplete: true,
    });
    expect(adminRouteAuthFailure(expired, now)).toBe("unauthenticated");
  });

  it("allows SUPERADMIN", () => {
    const token = tokenWith({
      exp: Math.floor(now / 1000) + 3600,
      roles: ["SUPERADMIN"],
    });
    expect(adminRouteAuthFailure(token, now)).toBeNull();
  });

  it("forbids a live token without salon admin roles", () => {
    const token = tokenWith({
      exp: Math.floor(now / 1000) + 3600,
      roles: ["USER"],
      passwordCredentialsEnabled: true,
      profileSetupComplete: true,
    });
    expect(adminRouteAuthFailure(token, now)).toBe("forbidden");
  });
});
