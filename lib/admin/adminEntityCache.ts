const STORAGE_PREFIX = "bookslot_admin_entity:";

const memory = new Map<string, unknown>();

function sessionStore(): Storage | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    return sessionStorage;
  } catch {
    return null;
  }
}

export function rememberAdminEntity<T>(key: string, value: T): void {
  memory.set(key, value);
  const store = sessionStore();
  if (!store) return;
  try {
    store.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

export function peekAdminEntity<T>(key: string): T | undefined {
  if (memory.has(key)) return memory.get(key) as T;
  const store = sessionStore();
  if (!store) return undefined;
  try {
    const raw = store.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as T;
    memory.set(key, parsed);
    return parsed;
  } catch {
    return undefined;
  }
}

export function clearAdminEntityCache(opts?: { memoryOnly?: boolean }): void {
  memory.clear();
  if (opts?.memoryOnly) return;
  const store = sessionStore();
  if (!store) return;
  const keys: string[] = [];
  for (let i = 0; i < store.length; i += 1) {
    const k = store.key(i);
    if (k?.startsWith(STORAGE_PREFIX)) keys.push(k);
  }
  for (const k of keys) store.removeItem(k);
}
