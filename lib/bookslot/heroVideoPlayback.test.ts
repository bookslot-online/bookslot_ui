import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  bindMutedHeroVideoAutoplay,
  bindServiceResultVideo,
  pauseHeroVideo,
  primeMutedHeroVideo,
} from "./heroVideoPlayback";

function mockVideo(overrides: Partial<HTMLVideoElement> = {}) {
  const listeners = new Map<string, Set<() => void>>();
  const video = {
    muted: false,
    defaultMuted: false,
    playsInline: false,
    preload: "metadata",
    controls: true,
    volume: 1,
    paused: true,
    ended: false,
    loop: false,
    duration: 12,
    readyState: 0,
    currentTime: 0,
    play: vi.fn().mockResolvedValue(undefined),
    pause: vi.fn(),
    setAttribute: vi.fn(),
    removeAttribute: vi.fn(),
    addEventListener(type: string, fn: () => void) {
      const set = listeners.get(type) ?? new Set();
      set.add(fn);
      listeners.set(type, set);
    },
    removeEventListener(type: string, fn: () => void) {
      listeners.get(type)?.delete(fn);
    },
    emit(type: string) {
      listeners.get(type)?.forEach((fn) => fn());
    },
    ...overrides,
  };
  return video as unknown as HTMLVideoElement & { emit: (type: string) => void; play: ReturnType<typeof vi.fn> };
}

describe("heroVideoPlayback", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "document",
      {
        visibilityState: "visible",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      } satisfies Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">,
    );
    vi.stubGlobal("IntersectionObserver", class {
      observe() {}
      disconnect() {}
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("forces muted inline before play attempts", () => {
    const video = mockVideo();
    primeMutedHeroVideo(video);
    expect(video.muted).toBe(true);
    expect(video.defaultMuted).toBe(true);
    expect(video.playsInline).toBe(true);
    expect(video.autoplay).toBe(true);
  });

  it("retries autoplay on canplay while a previous play() left paused=false without data", () => {
    const video = mockVideo({ paused: false, readyState: 0 });

    bindMutedHeroVideoAutoplay(video, true);
    expect(video.play).toHaveBeenCalled();

    video.play.mockClear();
    video.emit("canplay");
    expect(video.play).toHaveBeenCalled();
  });

  it("does not call play() again on a clip that is already advancing", () => {
    const video = mockVideo({ paused: false, readyState: 2, currentTime: 1.4 });
    bindMutedHeroVideoAutoplay(video, true);
    video.play.mockClear();
    video.emit("canplay");
    video.emit("playing");
    expect(video.play).not.toHaveBeenCalled();
  });

  it("does not use pointer or keyboard gestures to start playback", () => {
    const addEventListener = vi.fn();
    vi.stubGlobal(
      "document",
      {
        visibilityState: "visible",
        addEventListener,
        removeEventListener: vi.fn(),
      } satisfies Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">,
    );
    bindMutedHeroVideoAutoplay(mockVideo(), true);
    const types = addEventListener.mock.calls.map((call) => call[0]);
    expect(types).not.toContain("keydown");
    expect(types).not.toContain("pointerdown");
    expect(types).not.toContain("touchstart");
  });

  it("stops retrying once the clip is actually playing", () => {
    vi.useFakeTimers();
    const video = mockVideo({ paused: false, readyState: 2 });
    bindMutedHeroVideoAutoplay(video, true);
    video.play.mockClear();
    vi.advanceTimersByTime(800);
    expect(video.play).not.toHaveBeenCalled();
  });

  it("does not pause when releasing an active bind", () => {
    const video = mockVideo();
    const cleanup = bindMutedHeroVideoAutoplay(video, true);
    (video.pause as ReturnType<typeof vi.fn>).mockClear();
    cleanup();
    expect(video.pause).not.toHaveBeenCalled();
  });

  it("pauses and resets when the slide is not active", () => {
    const video = mockVideo();
    bindMutedHeroVideoAutoplay(video, false);
    expect(video.pause).toHaveBeenCalled();
    expect(video.currentTime).toBe(0);
  });

  it("pauseHeroVideo resets time", () => {
    const video = mockVideo();
    pauseHeroVideo(video);
    expect(video.pause).toHaveBeenCalled();
    expect(video.currentTime).toBe(0);
  });
});

describe("bindServiceResultVideo", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "document",
      {
        visibilityState: "visible",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      } satisfies Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads idle clips far enough to paint a first frame instead of a blank box", () => {
    const video = mockVideo();
    bindServiceResultVideo(video, false);
    expect(video.preload).toBe("auto");
    expect(video.autoplay).toBe(false);
    expect(video.removeAttribute).toHaveBeenCalledWith("autoplay");
  });

  it("starts muted playback when the slide becomes active", () => {
    const video = mockVideo({ readyState: 2 });
    bindServiceResultVideo(video, true);
    expect(video.play).toHaveBeenCalled();
    expect(video.muted).toBe(true);
  });

  it("shows a preview frame instead of a blank first keyframe when paused", () => {
    const video = mockVideo({ readyState: 2, currentTime: 0 });
    bindServiceResultVideo(video, false);
    expect(video.pause).toHaveBeenCalled();
    expect(video.currentTime).toBeGreaterThan(0);
  });

  it("seeks a preview frame after metadata if the file was not ready yet", () => {
    const video = mockVideo({ readyState: 0, currentTime: 0 });
    bindServiceResultVideo(video, false);
    video.readyState = 2;
    video.emit("loadeddata");
    expect(video.currentTime).toBeGreaterThan(0);
  });

  it("does not call play() on a warming clip so it cannot steal the page autoplay slot", () => {
    const video = mockVideo({ readyState: 3, paused: true, currentTime: 0 });
    bindServiceResultVideo(video, { warm: true });
    expect(video.preload).toBe("auto");
    expect(video.play).not.toHaveBeenCalled();
    expect(video.autoplay).toBe(false);
    expect(video.currentTime).toBeGreaterThan(0);
  });

  it("paints a preview frame on a warming clip once data arrives, without playing", () => {
    const video = mockVideo({ readyState: 0, currentTime: 0 });
    bindServiceResultVideo(video, { warm: true });
    expect(video.play).not.toHaveBeenCalled();
    video.readyState = 2;
    video.emit("loadeddata");
    expect(video.play).not.toHaveBeenCalled();
    expect(video.currentTime).toBeGreaterThan(0);
  });
});

describe("bindMutedHeroVideoAutoplay retries", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "document",
      {
        visibilityState: "visible",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      } satisfies Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("retries play if the first attempt was interrupted and the clip is still paused", () => {
    vi.useFakeTimers();
    const video = mockVideo({ paused: true, readyState: 2 });
    bindMutedHeroVideoAutoplay(video, true);
    video.play.mockClear();
    vi.advanceTimersByTime(400);
    expect(video.play).toHaveBeenCalled();
  });

  it("resumes after a later pause once the booking overlay closes", () => {
    vi.useFakeTimers();
    const video = mockVideo({ paused: false, readyState: 2 });
    bindMutedHeroVideoAutoplay(video, true);
    video.play.mockClear();
    vi.advanceTimersByTime(5000);
    video.paused = true;
    video.emit("pause");
    expect(video.play).toHaveBeenCalled();
  });

  it("rewinds a looping clip that Safari parked on the last frame", () => {
    const video = mockVideo({
      paused: true,
      ended: true,
      readyState: 2,
      currentTime: 12,
      duration: 12,
      loop: true,
    });
    bindMutedHeroVideoAutoplay(video, true);
    expect(video.currentTime).toBe(0);
    expect(video.play).toHaveBeenCalled();
  });

  it("does not restart a non-looping clip after it ends", () => {
    const video = mockVideo({
      paused: false,
      ended: false,
      readyState: 2,
      currentTime: 5,
      loop: false,
    });
    bindMutedHeroVideoAutoplay(video, true);
    video.play.mockClear();
    video.ended = true;
    video.paused = true;
    video.currentTime = 12;
    video.emit("ended");
    expect(video.currentTime).toBe(12);
    expect(video.play).not.toHaveBeenCalled();
  });

  it("defers play() until the parser clip has data so the first slide can autoplay", () => {
    const video = mockVideo({ paused: true, readyState: 0 });
    bindMutedHeroVideoAutoplay(video, true, { deferUntilReady: true });
    expect(video.play).not.toHaveBeenCalled();
    video.readyState = 2;
    video.emit("canplay");
    expect(video.play).toHaveBeenCalled();
  });

  it("plays immediately when a deferred clip is already buffered and still paused", () => {
    const video = mockVideo({ paused: true, readyState: 2 });
    bindMutedHeroVideoAutoplay(video, true, { deferUntilReady: true });
    expect(video.play).toHaveBeenCalled();
  });

  it("does not call play() on a deferred clip the parser already started", () => {
    const video = mockVideo({ paused: false, readyState: 2, currentTime: 0.3 });
    bindMutedHeroVideoAutoplay(video, true, { deferUntilReady: true });
    expect(video.play).not.toHaveBeenCalled();
  });

  it("rewinds when ended fires while still bound to play", () => {
    const video = mockVideo({
      paused: false,
      ended: false,
      readyState: 2,
      currentTime: 5,
      loop: true,
    });
    bindMutedHeroVideoAutoplay(video, true);
    video.play.mockClear();
    video.ended = true;
    video.paused = true;
    video.currentTime = 12;
    video.emit("ended");
    expect(video.currentTime).toBe(0);
    expect(video.play).toHaveBeenCalled();
  });
});