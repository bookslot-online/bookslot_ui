import { describe, expect, it } from "vitest";
import { hasPlatformAdminAccess, hasSalonAdminAccess } from "./jwtRoles";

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
});
