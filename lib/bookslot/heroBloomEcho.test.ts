import { afterEach, describe, expect, it, vi } from "vitest";
import { bindHeroBloomEcho } from "./heroBloomEcho";

function mockCanvas() {
  const drawImage = vi.fn();
  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => ({ drawImage })),
  };
  return { canvas: canvas as unknown as HTMLCanvasElement, drawImage };
}

function mockSource(overrides: Partial<HTMLVideoElement> = {}) {
  const listeners = new Map<string, Set<() => void>>();
  const source = {
    videoWidth: 1920,
    videoHeight: 1080,
    paused: false,
    readyState: 2,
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
    play: vi.fn(),
    ...overrides,
  };
  return source as unknown as HTMLVideoElement & { emit: (type: string) => void; play: ReturnType<typeof vi.fn> };
}

describe("bindHeroBloomEcho", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("paints the playing lead clip onto the canvas without calling play() on a second decoder", () => {
    const raf = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);
    const { canvas, drawImage } = mockCanvas();
    const source = mockSource();

    bindHeroBloomEcho(canvas, source);

    expect(source.play).not.toHaveBeenCalled();
    expect(canvas.width).toBe(320);
    expect(canvas.height).toBe(180);
    expect(drawImage).toHaveBeenCalledWith(source, 0, 0, 320, 180);
    expect(raf).toHaveBeenCalled();
  });

  it("paints again when the lead clip starts after a blank first frame", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const { canvas, drawImage } = mockCanvas();
    const source = mockSource({ paused: true, readyState: 0, videoWidth: 0, videoHeight: 0 });

    bindHeroBloomEcho(canvas, source);
    expect(drawImage).not.toHaveBeenCalled();

    source.readyState = 2;
    (source as unknown as { videoWidth: number }).videoWidth = 1280;
    (source as unknown as { videoHeight: number }).videoHeight = 720;
    source.paused = false;
    source.emit("playing");

    expect(drawImage).toHaveBeenCalledWith(source, 0, 0, 320, 180);
  });

  it("stops drawing after cleanup", () => {
    const callbacks: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      callbacks.push(cb);
      return callbacks.length;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const { canvas, drawImage } = mockCanvas();
    const source = mockSource();

    const stop = bindHeroBloomEcho(canvas, source);
    drawImage.mockClear();
    stop();
    callbacks.at(-1)?.(0);

    expect(drawImage).not.toHaveBeenCalled();
  });
});
