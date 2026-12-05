export function pauseHeroVideo(video: HTMLVideoElement): void {
  video.pause();
  try {
    video.currentTime = 0;
  } catch {
    /* seek before metadata */
  }
}

export function primeMutedHeroVideo(video: HTMLVideoElement): void {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.setAttribute("muted", "");
  video.setAttribute("autoplay", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "true");
}

function playMuted(video: HTMLVideoElement): void {
  primeMutedHeroVideo(video);
  const run = video.play();
  if (run && typeof run.catch === "function") {
    void run.catch(() => undefined);
  }
}

function isHeroVideoPlaying(video: HTMLVideoElement): boolean {
  return !video.paused && !video.ended && video.readyState >= 2;
}

/**
 * Pause inactive carousel slides; keep an already parser-started clip playing.
 * Does not listen for clicks/keys — those only mask a failed first autoplay.
 */
export function bindMutedHeroVideoAutoplay(video: HTMLVideoElement, shouldPlay: boolean): () => void {
  if (!shouldPlay) {
    pauseHeroVideo(video);
    return () => undefined;
  }

  let disposed = false;

  const attempt = () => {
    if (disposed) return;
    if (isHeroVideoPlaying(video)) return;
    playMuted(video);
  };

  attempt();
  video.addEventListener("loadeddata", attempt);
  video.addEventListener("canplay", attempt);
  video.addEventListener("canplaythrough", attempt);
  video.addEventListener("playing", attempt);

  const onVisibility = () => {
    if (typeof document === "undefined") return;
    if (document.visibilityState === "visible") attempt();
  };
  const onPageShow = () => attempt();
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibility);
  }
  if (typeof window !== "undefined") {
    window.addEventListener("pageshow", onPageShow);
  }

  return () => {
    disposed = true;
    video.removeEventListener("loadeddata", attempt);
    video.removeEventListener("canplay", attempt);
    video.removeEventListener("canplaythrough", attempt);
    video.removeEventListener("playing", attempt);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onVisibility);
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pageshow", onPageShow);
    }
  };
}
