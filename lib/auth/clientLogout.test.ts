import { afterEach, describe, expect, it, vi } from "vitest";
import { AUTH_TOKEN_KEY } from "./authSession";
import { ONBOARDING_DRAFT_KEY } from "@/lib/bookslot/onboardingDraft";
import { leaveAuthenticatedSession } from "./clientLogout";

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

  it("POSTs logout with CSRF and credentials, without Authorization", () => {
    const localStorage = memoryStorage({
      [AUTH_TOKEN_KEY]: "leftover-jwt",
      [ONBOARDING_DRAFT_KEY]: "{}",
    });
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=csrf-plain" });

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
    expect(fetchFn.mock.calls[0]?.[0]).toBe("/api/auth/logout");
    expect(fetchFn.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      keepalive: true,
      credentials: "include",
    });
    const headers = fetchFn.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
    expect(headers["X-XSRF-TOKEN"]).toBe("csrf-plain");
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(ONBOARDING_DRAFT_KEY)).toBeNull();
    expect(finishFetch).toBeTypeOf("function");
  });

  it("still leaves immediately when logout fetch is unavailable", () => {
    const localStorage = memoryStorage();
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    const replaceLocation = vi.fn();

    leaveAuthenticatedSession({ fetch: undefined, replaceLocation });

    expect(replaceLocation).toHaveBeenCalledWith("/auth/login");
  });
});
