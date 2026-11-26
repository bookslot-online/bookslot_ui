import { describe, expect, it } from "vitest";
import { splitMatchedText } from "./splitMatchedText";

describe("splitMatchedText", () => {
  it("returns a single unmatched segment without matches", () => {
    expect(splitMatchedText("Praha", undefined)).toEqual([{ text: "Praha", matched: false }]);
  });

  it("highlights a prefix match", () => {
    expect(splitMatchedText("Praha 1", [{ offset: 0, length: 5 }])).toEqual([
      { text: "Praha", matched: true },
      { text: " 1", matched: false },
    ]);
  });

  it("ignores empty and out-of-range matches", () => {
    expect(splitMatchedText("Praha", [{ offset: 9, length: 2 }, { offset: 1, length: 0 }])).toEqual([
      { text: "Praha", matched: false },
    ]);
  });
});
