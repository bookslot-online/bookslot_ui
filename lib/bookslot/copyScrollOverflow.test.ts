import { describe, expect, it } from "vitest";
import { copyScrollOverflowState } from "./copyScrollOverflow";

describe("copyScrollOverflowState", () => {
  it("is not overflow when content fits", () => {
    expect(copyScrollOverflowState(0, 200, 200)).toEqual({ overflow: false, atEnd: true });
    expect(copyScrollOverflowState(0, 200, 204)).toEqual({ overflow: false, atEnd: true });
  });

  it("is overflow at the top when content is taller", () => {
    expect(copyScrollOverflowState(0, 200, 400)).toEqual({ overflow: true, atEnd: false });
  });

  it("is at end near the bottom of overflowing copy", () => {
    expect(copyScrollOverflowState(192, 200, 400)).toEqual({ overflow: true, atEnd: true });
    expect(copyScrollOverflowState(100, 200, 400)).toEqual({ overflow: true, atEnd: false });
  });
});
