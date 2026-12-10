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
    readyState: 0,
    currentTime: 0,
    play: vi.fn().mockResolvedValue(undefined),
    pause: vi.fn(),
    setAttribute: vi.fn(),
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

  it("leaves idle clips on metadata preload so the warmed next video can buffer", () => {
    const video = mockVideo();
    bindServiceResultVideo(video, false);
    expect(video.preload).toBe("metadata");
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

  it("warms the next clip by decoding it, then parks at the start paused", async () => {
    const video = mockVideo({ readyState: 3, paused: true, currentTime: 0 });
    bindServiceResultVideo(video, { warm: true });
    expect(video.preload).toBe("auto");
    expect(video.play).toHaveBeenCalled();
    await Promise.resolve();
    expect(video.pause).toHaveBeenCalled();
  });

  it("defers warmup decode until the next clip can play", () => {
    const video = mockVideo({ readyState: 0 });
    bindServiceResultVideo(video, { warm: true });
    expect(video.play).not.toHaveBeenCalled();
    video.readyState = 3;
    video.emit("canplay");
    expect(video.play).toHaveBeenCalled();
  });

  it("does not keep a warming clip playing after the decode pulse", async () => {
    const video = mockVideo({ readyState: 3, paused: false });
    bindServiceResultVideo(video, { warm: true });
    await Promise.resolve();
    expect(video.pause).toHaveBeenCalled();
  });
});