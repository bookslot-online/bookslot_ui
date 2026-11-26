import { describe, expect, it } from "vitest";
import { heroMediaLayers } from "./heroMediaLayout";

describe("heroMediaLayers", () => {
  it("blooms stills and never covers the sharp layer", () => {
    expect(heroMediaLayers("photo.jpg", true)).toEqual({
      bloom: true,
      sharpFit: "contain",
      kenBurns: true,
    });
    expect(heroMediaLayers("clip.mp4", true)).toEqual({
      bloom: false,
      sharpFit: "contain",
      kenBurns: false,
    });
    expect(heroMediaLayers("photo.jpg", false)).toEqual({
      bloom: true,
      sharpFit: "contain",
      kenBurns: false,
    });
  });
});
