import { afterEach, describe, expect, it, vi } from "vitest";
import { AUTH_TOKEN_KEY } from "./authSession";
import { ONBOARDING_DRAFT_KEY } from "@/lib/bookslot/onboardingDraft";
import { leaveAuthenticatedSession } from "./clientLogout";
import { LOGOUT_GUARD_KEY } from "./logoutGuard";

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

  it("POSTs logout with CSRF and credentials, without Authorization", async () => {
    const localStorage = memoryStorage({
      [AUTH_TOKEN_KEY]: "leftover-jwt",
      [ONBOARDING_DRAFT_KEY]: "{}",
    });
    const sessionStorage = memoryStorage();
    vi.stubGlobal("window", { localStorage, sessionStorage });
    vi.stubGlobal("localStorage", localStorage);
    vi.stubGlobal("sessionStorage", sessionStorage);
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=csrf-plain" });

    let finishFetch: ((value: Response) => void) | undefined;
    const fetchFn = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          finishFetch = resolve;
        }),
    );
    const replaceLocation = vi.fn();

    const done = leaveAuthenticatedSession({ fetch: fetchFn, replaceLocation });

    expect(replaceLocation).not.toHaveBeenCalled();
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0]?.[0]).toBe("/api/auth/logout");
    expect(fetchFn.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      keepalive: true,
      credentials: "include",
    });
    const headers = fetchFn.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
    expect(finishFetch).toBeTypeOf("function");
    finishFetch?.(mockOk());
    await done;
    expect(replaceLocation).toHaveBeenCalledTimes(1);
    expect(replaceLocation).toHaveBeenCalledWith("/auth/login");
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(ONBOARDING_DRAFT_KEY)).toBeNull();
    expect(sessionStorage.getItem(LOGOUT_GUARD_KEY)).toBe("1");
  });

  it("still leaves immediately when logout fetch is unavailable", async () => {
    const localStorage = memoryStorage();
    const sessionStorage = memoryStorage();
    vi.stubGlobal("window", { localStorage, sessionStorage });
    vi.stubGlobal("localStorage", localStorage);
    vi.stubGlobal("sessionStorage", sessionStorage);
    const replaceLocation = vi.fn();

    await leaveAuthenticatedSession({ fetch: undefined, replaceLocation });

    expect(replaceLocation).toHaveBeenCalledWith("/auth/login");
  });
});

function mockOk(): Response {
  return {
    ok: true,
    status: 204,
    headers: { get: () => null },
  } as unknown as Response;
}
