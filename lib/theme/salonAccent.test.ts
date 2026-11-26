import { beforeAll, describe, expect, it } from "vitest";
import { normalizeHex, parseFlexibleHex, publishWorkspaceAccent, subscribeWorkspaceAccent } from "./salonAccent";

beforeAll(() => {
  const target = new EventTarget();
  (globalThis as unknown as { window: EventTarget }).window = target;
});

describe("parseFlexibleHex", () => {
  it("accepts 3-digit, 6-digit, and hash-less codes", () => {
    expect(parseFlexibleHex("#fff")).toBe("#ffffff");
    expect(parseFlexibleHex("C9A27A")).toBe("#c9a27a");
    expect(parseFlexibleHex("#d4af37aa")).toBe("#d4af37");
    expect(parseFlexibleHex("nope")).toBeNull();
  });
});

describe("workspace accent broadcast", () => {
  it("notifies subscribers with a normalized hex", () => {
    const seen: string[] = [];
    const unsubscribe = subscribeWorkspaceAccent((hex) => seen.push(hex));
    publishWorkspaceAccent("#D4AF37");
    unsubscribe();
    publishWorkspaceAccent("#2d6a5a");
    expect(seen).toEqual([normalizeHex("#D4AF37")]);
  });
});
