import { describe, expect, it } from "vitest";
import { arrayMove, mergeResultPhotoPaths, samePhotoOrder } from "./serviceResultPhotos";

describe("serviceResultPhotos", () => {
  it("moves an item to a new index", () => {
    expect(arrayMove(["a", "b", "c", "d"], 3, 0)).toEqual(["d", "a", "b", "c"]);
    expect(arrayMove(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(arrayMove(["a", "b"], 0, 0)).toEqual(["a", "b"]);
  });

  it("rebuilds saved and newly uploaded paths in editor order", () => {
    expect(
      mergeResultPhotoPaths(
        [
          { kind: "queued" },
          { kind: "saved", path: "/a.jpg" },
          { kind: "queued" },
          { kind: "saved", path: "/b.jpg" },
        ],
        ["/new-1.jpg", "/new-2.jpg"],
      ),
    ).toEqual(["/new-1.jpg", "/a.jpg", "/new-2.jpg", "/b.jpg"]);
  });

  it("compares photo order by path", () => {
    expect(samePhotoOrder(["/a", "/b"], ["/a", "/b"])).toBe(true);
    expect(samePhotoOrder(["/a", "/b"], ["/b", "/a"])).toBe(false);
  });
});
