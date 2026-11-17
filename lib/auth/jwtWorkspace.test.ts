import { describe, expect, it } from "vitest";
import {
  hostLabelFromWorkspaceId,
  readHostLabelFromToken,
  readLocaleFromAuth,
  readLocaleFromToken,
  readWorkspaceIdFromToken,
  resolveAdminWorkspaceId,
} from "./jwtWorkspace";

function tokenWith(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `eyJhbGciOiJub25lIn0.${body}.sig`;
}

describe("readLocaleFromAuth", () => {
  it("prefers login body locale, then user.locale, then JWT claim", () => {
    expect(readLocaleFromAuth({ locale: "de" }, tokenWith({ locale: "uk" }))).toBe("de");
    expect(readLocaleFromAuth({ user: { locale: "fr" } }, tokenWith({ locale: "uk" }))).toBe("fr");
    expect(readLocaleFromAuth({}, tokenWith({ locale: "cs" }))).toBe("cs");
    expect(readLocaleFromToken(tokenWith({ sub: "user" }))).toBeNull();
  });
});

describe("readWorkspaceIdFromToken", () => {
  it("reads workspaceId from the JWT payload", () => {
    expect(readWorkspaceIdFromToken(tokenWith({ workspaceId: "ws_maria-nails" }))).toBe("ws_maria-nails");
  });

  it("returns null when the payload has no workspace", () => {
    expect(readWorkspaceIdFromToken(tokenWith({ sub: "user" }))).toBeNull();
    expect(readWorkspaceIdFromToken(null)).toBeNull();
  });
});

describe("resolveAdminWorkspaceId", () => {
  it("returns workspaceId from the JWT", () => {
    expect(resolveAdminWorkspaceId(tokenWith({ workspaceId: "ws_maria-nails" }))).toBe("ws_maria-nails");
  });

  it("returns empty string when JWT has no workspaceId (no demo fallback)", () => {
    const previous = process.env.NEXT_PUBLIC_DEV_WORKSPACE_ID;
    process.env.NEXT_PUBLIC_DEV_WORKSPACE_ID = "ws_oksananails";
    try {
      expect(resolveAdminWorkspaceId(tokenWith({ sub: "user" }))).toBe("");
      expect(resolveAdminWorkspaceId(null)).toBe("");
    } finally {
      if (previous === undefined) {
        delete process.env.NEXT_PUBLIC_DEV_WORKSPACE_ID;
      } else {
        process.env.NEXT_PUBLIC_DEV_WORKSPACE_ID = previous;
      }
    }
  });
});

describe("hostLabelFromWorkspaceId", () => {
  it("strips the ws_ prefix used by onboarding ids", () => {
    expect(hostLabelFromWorkspaceId("ws_maria-nails")).toBe("maria-nails");
    expect(hostLabelFromWorkspaceId("ws_oksananails")).toBe("oksananails");
  });

  it("returns null without a ws_ workspace id", () => {
    expect(hostLabelFromWorkspaceId("")).toBeNull();
    expect(hostLabelFromWorkspaceId(null)).toBeNull();
    expect(hostLabelFromWorkspaceId("ws1")).toBeNull();
  });
});

describe("readHostLabelFromToken", () => {
  it("prefers an explicit hostLabel claim", () => {
    expect(readHostLabelFromToken(tokenWith({ hostLabel: "studio-lina", workspaceId: "ws_other" }))).toBe(
      "studio-lina",
    );
  });

  it("falls back to the workspaceId prefix", () => {
    expect(readHostLabelFromToken(tokenWith({ workspaceId: "ws_maria-nails" }))).toBe("maria-nails");
    expect(readHostLabelFromToken(tokenWith({ sub: "user" }))).toBeNull();
  });
});
