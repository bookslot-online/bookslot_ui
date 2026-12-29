import { describe, expect, it } from "vitest";
import {
  nextQueuedVideoIndex,
  previousQueuedVideoIndex,
  serviceCarouselVideoLoops,
  warmedVideoIndexes,
} from "./serviceCarouselQueue";

const photo = "https://media.bookslot.online/ws/a.jpg";
const videoA = "https://media.bookslot.online/ws/a.mp4";
const videoB = "https://media.bookslot.online/ws/b.mp4";
const videoC = "https://media.bookslot.online/ws/c.webm";

describe("serviceCarouselQueue", () => {
  it("points at the next video after the playing clip, skipping photos", () => {
    expect(nextQueuedVideoIndex([photo, videoA, photo, videoB], 1)).toBe(3);
  });

  it("wraps to the first video in the queue", () => {
    expect(nextQueuedVideoIndex([videoA, photo, videoB], 2)).toBe(0);
  });

  it("returns null when there is no other video to prepare", () => {
    expect(nextQueuedVideoIndex([photo, videoA, photo], 1)).toBeNull();
    expect(nextQueuedVideoIndex([photo, photo], 0)).toBeNull();
  });

  it("prepares the previous video for back navigation", () => {
    expect(previousQueuedVideoIndex([videoA, photo, videoB], 2)).toBe(0);
    expect(previousQueuedVideoIndex([videoA, photo, videoB], 0)).toBe(2);
  });

  it("warms both neighbors when several videos are in the queue", () => {
    expect(warmedVideoIndexes([videoA, photo, videoB, videoC], 2).sort()).toEqual([0, 3]);
  });

  it("loops a lone service video and plays once when another slide follows", () => {
    expect(serviceCarouselVideoLoops(1)).toBe(true);
    expect(serviceCarouselVideoLoops(2)).toBe(false);
  });
});
