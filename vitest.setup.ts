import "@testing-library/jest-dom/vitest"

// jsdom does not provide localStorage/sessionStorage for opaque-origin documents (e.g. about:blank).
// Provide a minimal in-memory implementation so source code using the bare globals works under vitest.
function createMemoryStorage(): Storage {
    const store = new Map<string, string>()
    return {
        get length() {
            return store.size
        },
        clear() {
            store.clear()
        },
        getItem(key: string) {
            return store.has(key) ? store.get(key)! : null
        },
        key(index: number) {
            return Array.from(store.keys())[index] ?? null
        },
        removeItem(key: string) {
            store.delete(key)
        },
        setItem(key: string, value: string) {
            store.set(key, String(value))
        },
    }
}

if (typeof globalThis.localStorage === "undefined" || globalThis.localStorage == null) {
    globalThis.localStorage = createMemoryStorage()
}
if (typeof globalThis.sessionStorage === "undefined" || globalThis.sessionStorage == null) {
    globalThis.sessionStorage = createMemoryStorage()
}
