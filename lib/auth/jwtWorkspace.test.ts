import { describe, expect, it } from "vitest";
import { readWorkspaceIdFromToken } from "./jwtWorkspace";

function tokenWith(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `eyJhbGciOiJub25lIn0.${body}.sig`;
}

describe("readWorkspaceIdFromToken", () => {
  it("reads workspaceId from the JWT payload", () => {
    expect(readWorkspaceIdFromToken(tokenWith({ workspaceId: "ws_maria-nails" }))).toBe("ws_maria-nails");
  });

  it("returns null when the payload has no workspace", () => {
    expect(readWorkspaceIdFromToken(tokenWith({ sub: "user" }))).toBeNull();
    expect(readWorkspaceIdFromToken(null)).toBeNull();
  });
});
