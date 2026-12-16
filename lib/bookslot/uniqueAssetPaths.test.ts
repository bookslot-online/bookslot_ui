import { describe, expect, it } from "vitest";
import { uniqueAssetPaths } from "./uniqueAssetPaths";

describe("uniqueAssetPaths", () => {
  it("keeps first-seen order and drops duplicates", () => {
    expect(uniqueAssetPaths(["/a.svg", " /a.svg ", "/b.svg", "/a.svg", ""])).toEqual([
      "/a.svg",
      "/b.svg",
    ]);
  });
});
