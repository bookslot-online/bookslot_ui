import { describe, expect, it } from "vitest";
import {
  alignHeroSlideLayouts,
  coverOverflow,
  defaultHeroSlideLayout,
  heroCoverImageStyle,
  heroFocusStyle,
  pointerToHeroFocusPercent,
  remapHeroSlideLayouts,
  sanitizeHeroSlideLayout,
} from "./heroSlideLayout";
import { heroCoverClass } from "@/lib/csp/styleClasses";

describe("heroSlideLayout", () => {
  it("defaults missing layouts to contain and center", () => {
    expect(sanitizeHeroSlideLayout(undefined)).toEqual(defaultHeroSlideLayout());
    expect(alignHeroSlideLayouts(2, [{ fit: "cover", focusX: 10, focusY: 90 }])).toEqual([
      { fit: "cover", focusX: 10, focusY: 90, scale: 1 },
      defaultHeroSlideLayout(),
    ]);
  });

  it("keeps a photo's crop when the gallery is reordered", () => {
    expect(
      remapHeroSlideLayouts(
        ["a.jpg", "b.jpg"],
        [
          { fit: "cover", focusX: 20, focusY: 80 },
          { fit: "contain", focusX: 50, focusY: 50 },
        ],
        ["b.jpg", "a.jpg"],
      ),
    ).toEqual([
      { fit: "contain", focusX: 50, focusY: 50, scale: 1 },
      { fit: "cover", focusX: 20, focusY: 80, scale: 1 },
    ]);
  });

  it("maps object-position from focus percents", () => {
    expect(heroFocusStyle(0, 100)).toEqual({ objectPosition: "0% 100%" });
  });

  it("adds transform when cover zoom is above 1", () => {
    expect(heroCoverImageStyle(20, 80, 1.5)).toEqual({
      objectPosition: "20% 80%",
      "--photo-zoom": "1.5",
      "--photo-focus-x": "20%",
      "--photo-focus-y": "80%",
    });
    expect(heroCoverImageStyle(50, 50, 1)).toEqual({
      objectPosition: "50% 50%",
      "--photo-zoom": "1",
      "--photo-focus-x": "50%",
      "--photo-focus-y": "50%",
    });
    expect(heroCoverClass(20, 80, 1.5)).toContain("hero-zs-15");
    expect(heroCoverClass(50, 50, 1)).toContain("hero-fx-50");
  });

  it("pans cover overflow with the pointer and ignores locked axes", () => {
    expect(
      pointerToHeroFocusPercent({
        startFocusX: 50,
        startFocusY: 50,
        startClientX: 100,
        startClientY: 100,
        clientX: 150,
        clientY: 80,
        extraW: 200,
        extraH: 0,
      }),
    ).toEqual({ x: 25, y: 50 });
    expect(coverOverflow({ width: 1000, height: 500 }, { width: 400, height: 800 })).toEqual({
      extraW: 0,
      extraH: 1500,
    });
  });
});
