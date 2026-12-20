import { describe, expect, it } from "vitest";
import {
  hasPlatformAdminAccess,
  hasPlatformAdminRoles,
  hasSalonAdminAccess,
  hasSalonAdminRoles,
  requiresEmailChangeStepUp,
} from "./jwtRoles";

function tokenWith(roles: string[]): string {
  const body = Buffer.from(JSON.stringify({ roles })).toString("base64url");
  return `eyJhbGciOiJub25lIn0.${body}.sig`;
}

describe("jwtRoles", () => {
  it("lets SUPERADMIN into salon admin routes", () => {
    expect(hasSalonAdminAccess(tokenWith(["SUPERADMIN"]))).toBe(true);
    expect(hasPlatformAdminAccess(tokenWith(["SUPERADMIN"]))).toBe(true);
  });

  it("treats ADMIN as platform admin", () => {
    expect(hasPlatformAdminAccess(tokenWith(["ADMIN"]))).toBe(true);
    expect(hasPlatformAdminAccess(tokenWith(["SALON_OWNER"]))).toBe(false);
  });

  it("reads the same roles from a SanitizedUser roles array", () => {
    expect(hasSalonAdminRoles(["USER", "SALON_OWNER"])).toBe(true);
    expect(hasPlatformAdminRoles(["ADMIN"])).toBe(true);
    expect(hasPlatformAdminRoles(["SALON_OWNER"])).toBe(false);
    expect(hasSalonAdminRoles(["USER"])).toBe(false);
  });

  it("requires email-change step-up only for SALON_OWNER and SALON_ADMIN", () => {
    expect(requiresEmailChangeStepUp(["SALON_OWNER"])).toBe(true);
    expect(requiresEmailChangeStepUp(["USER", "SALON_ADMIN"])).toBe(true);
    expect(requiresEmailChangeStepUp(["STAFF"])).toBe(false);
    expect(requiresEmailChangeStepUp(["USER"])).toBe(false);
    expect(requiresEmailChangeStepUp(undefined)).toBe(false);
  });
});
