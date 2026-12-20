export const LOGOUT_GUARD_KEY = "bookslot.loggedOut";

export function markLoggedOut(storage?: Storage | null): void {
  if (!storage) return;
  try {
    storage.setItem(LOGOUT_GUARD_KEY, "1");
  } catch {
    /* private mode */
  }
}

/** True once after Вийти so the login page does not bounce back into admin. */
export function consumeLoggedOutGuard(storage?: Storage | null): boolean {
  if (!storage) return false;
  try {
    if (storage.getItem(LOGOUT_GUARD_KEY) !== "1") return false;
    storage.removeItem(LOGOUT_GUARD_KEY);
    return true;
  } catch {
    return false;
  }
}

export function shouldEnterSessionFromLoginPage(opts: {
  justLoggedOut: boolean;
  hasUser: boolean;
}): boolean {
  return opts.hasUser && !opts.justLoggedOut;
}
