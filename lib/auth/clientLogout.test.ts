import { afterEach, describe, expect, it, vi } from "vitest";
import { AUTH_TOKEN_KEY } from "./authSession";
import { ONBOARDING_DRAFT_KEY } from "@/lib/bookslot/onboardingDraft";
import { leaveAuthenticatedSession } from "./clientLogout";

function tokenWith(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `eyJhbGciOiJub25lIn0.${body}.sig`;
}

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
    get length() {
      return store.size;
    },
    key: (index: number) => [...store.keys()][index] ?? null,
    store,
  };
}

describe("leaveAuthenticatedSession", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends a keepalive session delete and replaces location before that request finishes", () => {
    const token = tokenWith({
      exp: Math.floor(Date.now() / 1000) + 3600,
      deviceId: "dev/abc+1",
    });
    const localStorage = memoryStorage({
      [AUTH_TOKEN_KEY]: token,
      [ONBOARDING_DRAFT_KEY]: "{}",
    });
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    vi.stubGlobal("document", { cookie: "at=old" });

    let finishFetch: ((value: Response) => void) | undefined;
    const fetchFn = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          finishFetch = resolve;
        }),
    );
    const replaceLocation = vi.fn();

    leaveAuthenticatedSession({ fetch: fetchFn, replaceLocation });

    expect(replaceLocation).toHaveBeenCalledTimes(1);
    expect(replaceLocation).toHaveBeenCalledWith("/auth/login");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0]?.[0]).toBe("/api/v1/users/sessions/dev%2Fabc%2B1");
    expect(fetchFn.mock.calls[0]?.[1]).toMatchObject({
      method: "DELETE",
      keepalive: true,
      credentials: "include",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(ONBOARDING_DRAFT_KEY)).toBeNull();
    expect(finishFetch).toBeTypeOf("function");
  });

  it("still leaves immediately when there is no device session to revoke", () => {
    const localStorage = memoryStorage();
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    const fetchFn = vi.fn();
    const replaceLocation = vi.fn();

    leaveAuthenticatedSession({ fetch: fetchFn, replaceLocation });

    expect(fetchFn).not.toHaveBeenCalled();
    expect(replaceLocation).toHaveBeenCalledWith("/auth/login");
  });
});
