import { describe, expect, it } from "vitest";
import {
  defaultServiceResultPhotoLayout,
  remapResultPhotoLayouts,
  servicePhotoCardMediaRem,
  serviceResultPhotoImageProps,
  serviceResultPhotoZoomStyle,
  serviceResultPhotoPreviewAspect,
  resultPhotoLayoutsForSavedItems,
} from "@/lib/bookslot/serviceResultPhotoLayout";
import type { ResultPhotoItem } from "@/lib/bookslot/serviceResultPhotos";

describe("serviceResultPhotoLayout", () => {
  it("defaults to cover centered", () => {
    expect(defaultServiceResultPhotoLayout()).toEqual({ fit: "cover", focusX: 50, focusY: 50, scale: 1 });
  });

  it("remaps layouts when paths reorder", () => {
    const remapped = remapResultPhotoLayouts(
      ["a", "b"],
      [
        { fit: "cover", focusX: 20, focusY: 80 },
        { fit: "contain", focusX: 50, focusY: 50 },
      ],
      ["b", "a"],
    );
    expect(remapped[0].fit).toBe("cover");
    expect(remapped[1].focusX).toBe(20);
  });

  it("always fills the card frame", () => {
    expect(serviceResultPhotoImageProps({ fit: "contain", focusX: 20, focusY: 80, scale: 2 })).toEqual({
      fit: "cover",
      style: {
        objectPosition: "20% 80%",
        "--photo-zoom": "2",
        "--photo-focus-x": "20%",
        "--photo-focus-y": "80%",
      },
    });
  });

  it("zooms the crop layer from the focal point", () => {
    expect(serviceResultPhotoZoomStyle({ fit: "cover", focusX: 20, focusY: 80, scale: 2 })).toEqual({
      transform: "scale(2)",
      transformOrigin: "20% 80%",
    });
  });

  it("keeps layouts aligned to saved photo indices when queued items exist", () => {
    const items: ResultPhotoItem[] = [
      { id: "a", kind: "saved", path: "/a.jpg" },
      { id: "q", kind: "queued", file: new File([], "b.jpg"), previewUrl: "blob:b" },
      { id: "c", kind: "saved", path: "/c.jpg" },
    ];
    const layouts = [
      { fit: "cover" as const, focusX: 10, focusY: 20 },
      { fit: "cover" as const, focusX: 30, focusY: 40 },
      { fit: "cover" as const, focusX: 50, focusY: 60 },
    ];
    expect(resultPhotoLayoutsForSavedItems(items, layouts)).toEqual([
      { fit: "cover", focusX: 10, focusY: 20, scale: 1 },
      { fit: "cover", focusX: 50, focusY: 60, scale: 1 },
    ]);
  });

  it("matches desktop service card height tokens", () => {
    expect(servicePhotoCardMediaRem("compact").height).toBe(22);
    expect(servicePhotoCardMediaRem("standard").height).toBe(28);
    expect(servicePhotoCardMediaRem("spacious").height).toBe(36);
    const compact = serviceResultPhotoPreviewAspect("compact").detail;
    const standard = serviceResultPhotoPreviewAspect("standard").detail;
    const spacious = serviceResultPhotoPreviewAspect("spacious").detail;
    expect(compact).toBeGreaterThan(standard);
    expect(standard).toBeGreaterThan(spacious);
    expect(servicePhotoCardMediaRem("compact").width).toBeCloseTo(35.7, 5);
    expect(compact).toBeCloseTo(35.7 / 22, 5);
    expect(standard).toBeCloseTo(35.7 / 28, 5);
    expect(spacious).toBeCloseTo(35.7 / 36, 5);
  });
});