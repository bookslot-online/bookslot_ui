import { describe, expect, it, vi } from "vitest";
import { reloadIfRestoredFromBfCache } from "./bfCache";

describe("reloadIfRestoredFromBfCache", () => {
  it("reloads only when the page was restored from bfcache", () => {
    const reload = vi.fn();
    reloadIfRestoredFromBfCache(false, reload);
    expect(reload).not.toHaveBeenCalled();
    reloadIfRestoredFromBfCache(true, reload);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
