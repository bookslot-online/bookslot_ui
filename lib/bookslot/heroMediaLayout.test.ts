import { describe, expect, it } from "vitest";
import { heroMediaLayers } from "./heroMediaLayout";

describe("heroMediaLayers", () => {
  it("blooms contained stills and videos without covering the sharp layer", () => {
    expect(heroMediaLayers("photo.jpg", true)).toEqual({
      bloom: true,
      sharpFit: "contain",
      kenBurns: true,
    });
    expect(heroMediaLayers("clip.mp4", true)).toEqual({
      bloom: true,
      sharpFit: "contain",
      kenBurns: false,
    });
    expect(heroMediaLayers("photo.jpg", false)).toEqual({
      bloom: true,
      sharpFit: "contain",
      kenBurns: false,
    });
  });

  it("drops bloom when the slide fills the frame", () => {
    expect(heroMediaLayers("photo.jpg", true, "cover")).toEqual({
      bloom: false,
      sharpFit: "cover",
      kenBurns: false,
    });
    expect(heroMediaLayers("clip.mp4", true, "cover")).toEqual({
      bloom: false,
      sharpFit: "cover",
      kenBurns: false,
    });
  });
});
