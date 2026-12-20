import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AUTH_TOKEN_KEY,
  applyAuthSessionForToken,
  clearAllAuthSessions,
  discardExpiredAuthSession,
  getBearerToken,
  hasAuthCookie,
  isFullyAuthenticatedInToken,
  peekStoredAuthToken,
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

function memoryStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    store,
  };
}

describe("hasAuthCookie", () => {
  it("detects the server session cookie on a request Cookie header", () => {
    expect(hasAuthCookie("at=server-set; Path=/")).toBe(true);
    expect(hasAuthCookie("locale=uk; theme=dark")).toBe(false);
    expect(hasAuthCookie("")).toBe(false);
  });
});

describe("applyAuthSessionForToken", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not write a JWT to localStorage or a JS-writable at cookie", () => {
    const localStorage = memoryStorage();
    const document = { cookie: "locale=uk" };
    const dispatchEvent = vi.fn();
    vi.stubGlobal("window", { localStorage, dispatchEvent });
    vi.stubGlobal("localStorage", localStorage);
    vi.stubGlobal("document", document);

    applyAuthSessionForToken(liveAuth);

    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(document.cookie).not.toMatch(/(?:^|; )at=/);
    expect(getBearerToken()).toBeNull();
    expect(dispatchEvent).toHaveBeenCalled();
  });
});

describe("getBearerToken", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("never returns a JWT from leftover localStorage auth_token", () => {
    const localStorage = memoryStorage({ [AUTH_TOKEN_KEY]: liveAuth });
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    expect(getBearerToken()).toBeNull();
    expect(peekStoredAuthToken()).toBeNull();
  });
});

describe("isFullyAuthenticatedInToken", () => {
  it("still parses a JWT argument (tokens are no longer stored in JS)", () => {
    expect(isFullyAuthenticatedInToken(expiredAuth)).toBe(false);
    expect(isFullyAuthenticatedInToken(liveAuth)).toBe(true);
  });
});

describe("clearAllAuthSessions", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("drops leftover auth_token without writing an at cookie", () => {
    const localStorage = memoryStorage({ [AUTH_TOKEN_KEY]: liveAuth });
    const document = { cookie: "locale=uk" };
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    vi.stubGlobal("document", document);
    clearAllAuthSessions();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(document.cookie).not.toMatch(/(?:^|; )at=/);
  });
});

describe("discardExpiredAuthSession", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not treat leftover localStorage JWT as a live session", () => {
    const localStorage = memoryStorage({ [AUTH_TOKEN_KEY]: expiredAuth });
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    vi.stubGlobal("document", { cookie: "" });
    expect(discardExpiredAuthSession()).toBe(false);
    expect(getBearerToken()).toBeNull();
  });
});
