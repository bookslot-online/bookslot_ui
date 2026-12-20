import { describe, expect, it } from "vitest";
import { durationListOverflows } from "./durationListOverflow";

describe("durationListOverflows", () => {
  it("is false when content fits", () => {
    expect(durationListOverflows(400, 400)).toBe(false);
    expect(durationListOverflows(400, 401)).toBe(false);
  });

  it("is false within 1px slack", () => {
    expect(durationListOverflows(401, 400)).toBe(false);
  });

  it("is true when content is taller than the viewport plus slack", () => {
    expect(durationListOverflows(402, 400)).toBe(true);
  });
});
