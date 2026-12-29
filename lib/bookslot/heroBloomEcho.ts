/** Bloom is blurred ~88px — a tiny bitmap is enough. Never copy the full clip. */
const BLOOM_MAX_EDGE_PX = 320;

export function heroBloomEchoSize(
  videoWidth: number,
  videoHeight: number,
): { width: number; height: number } {
  const edge = Math.max(videoWidth, videoHeight);
  if (edge <= BLOOM_MAX_EDGE_PX) {
    return { width: videoWidth, height: videoHeight };
  }
  const scale = BLOOM_MAX_EDGE_PX / edge;
  return {
    width: Math.max(1, Math.round(videoWidth * scale)),
    height: Math.max(1, Math.round(videoHeight * scale)),
  };
}

function pageIsHidden(): boolean {
  return typeof document !== "undefined" && document.visibilityState === "hidden";
}

export function bindHeroBloomEcho(
  canvas: HTMLCanvasElement,
  source: HTMLVideoElement,
): () => void {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return () => undefined;

  let cancelled = false;
  let frame = 0;
  let usingVideoFrame = false;

  const paint = () => {
    if (cancelled) return;
    const srcW = source.videoWidth;
    const srcH = source.videoHeight;
    if (srcW < 1 || srcH < 1) return;
    const { width, height } = heroBloomEchoSize(srcW, srcH);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    try {
      ctx.drawImage(source, 0, 0, width, height);
    } catch {
      /* cross-origin or decoder not ready */
    }
  };

  const stopFrame = () => {
    if (!frame) return;
    if (usingVideoFrame && typeof source.cancelVideoFrameCallback === "function") {
      source.cancelVideoFrameCallback(frame);
    } else {
      cancelAnimationFrame(frame);
    }
    frame = 0;
    usingVideoFrame = false;
  };

  const tick = () => {
    frame = 0;
    usingVideoFrame = false;
    if (cancelled) return;
    if (source.paused || pageIsHidden()) return;
    paint();
    schedule();
  };

  const schedule = () => {
    if (cancelled || frame) return;
    if (source.paused || pageIsHidden()) return;
    const rvfc = source.requestVideoFrameCallback;
    if (typeof rvfc === "function") {
      usingVideoFrame = true;
      frame = rvfc.call(source, tick);
      return;
    }
    usingVideoFrame = false;
    frame = requestAnimationFrame(tick);
  };

  const startLoop = () => {
    paint();
    schedule();
  };

  const onPause = () => {
    stopFrame();
    paint();
  };

  const onVisibility = () => {
    if (pageIsHidden()) {
      stopFrame();
      return;
    }
    startLoop();
  };

  source.addEventListener("loadedmetadata", startLoop);
  source.addEventListener("loadeddata", startLoop);
  source.addEventListener("playing", startLoop);
  source.addEventListener("seeked", startLoop);
  source.addEventListener("pause", onPause);
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibility);
  }
  startLoop();

  return () => {
    cancelled = true;
    stopFrame();
    source.removeEventListener("loadedmetadata", startLoop);
    source.removeEventListener("loadeddata", startLoop);
    source.removeEventListener("playing", startLoop);
    source.removeEventListener("seeked", startLoop);
    source.removeEventListener("pause", onPause);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onVisibility);
    }
  };
}
