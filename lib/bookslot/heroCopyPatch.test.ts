import { describe, expect, it } from "vitest";
import { heroCopyPatchEchoed } from "./heroCopyPatch";

describe("heroCopyPatchEchoed", () => {
  it("is false when the server omitted the percents", () => {
    expect(
      heroCopyPatchEchoed(
        { heroTextMode: "glass" } as Parameters<typeof heroCopyPatchEchoed>[0],
        { x: 92, y: 18 },
      ),
    ).toBe(false);
    expect(heroCopyPatchEchoed({ heroCopyX: 92 }, { x: 92, y: 18 })).toBe(false);
  });

  it("is true when both percents came back", () => {
    expect(heroCopyPatchEchoed({ heroCopyX: 92, heroCopyY: 18 }, { x: 92, y: 18 })).toBe(true);
  });
});
