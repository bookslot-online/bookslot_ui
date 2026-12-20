import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AUTH_TOKEN_KEY,
  discardExpiredAuthSession,
  getBearerToken,
  isFullyAuthenticatedInToken,
  setAuthCookie,
} from "./authSession";

function tokenWith(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `eyJhbGciOiJub25lIn0.${body}.sig`;
}

const liveAuth = tokenWith({
  exp: Math.floor(Date.now() / 1000) + 3600,
  passwordCredentialsEnabled: true,
  profileSetupComplete: true,
});

const expiredAuth = tokenWith({
  exp: Math.floor(Date.now() / 1000) - 60,
  passwordCredentialsEnabled: true,
  profileSetupComplete: true,
  workspaceId: "ws_studio",
});

describe("setAuthCookie", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets Max-Age=36000 by default", () => {
    const document = { cookie: "" };
    vi.stubGlobal("document", document);
    vi.stubGlobal("location", { protocol: "https:" });
    setAuthCookie("tok");
    expect(document.cookie).toContain("Max-Age=36000");
  });
});

describe("isFullyAuthenticatedInToken", () => {
  it("rejects an expired JWT even when profile claims are complete", () => {
    expect(isFullyAuthenticatedInToken(expiredAuth)).toBe(false);
    expect(isFullyAuthenticatedInToken(liveAuth)).toBe(true);
  });
});

describe("getBearerToken", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns null for an expired token left in localStorage", () => {
    const store = new Map<string, string>([[AUTH_TOKEN_KEY, expiredAuth]]);
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    });
    expect(getBearerToken()).toBeNull();
    expect(store.get(AUTH_TOKEN_KEY)).toBe(expiredAuth);
  });
});

describe("discardExpiredAuthSession", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("clears storage when the stored JWT is expired", () => {
    const store = new Map<string, string>([[AUTH_TOKEN_KEY, expiredAuth]]);
    const localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    };
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("document", { cookie: "at=old" });
    vi.stubGlobal("localStorage", localStorage);
    expect(discardExpiredAuthSession()).toBe(true);
    expect(store.has(AUTH_TOKEN_KEY)).toBe(false);
  });
});
