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

function rewindIfFinished(video: HTMLVideoElement): void {
  if (!video.loop) return;
  const duration = Number(video.duration);
  const atEnd =
    video.ended || (Number.isFinite(duration) && duration > 0 && video.currentTime >= duration - 0.05);
  if (!atEnd) return;
  try {
    video.currentTime = 0;
  } catch {
    /* seek before metadata */
  }
}

function playMuted(video: HTMLVideoElement): void {
  primeMutedHeroVideo(video);
  rewindIfFinished(video);
  const run = video.play();
  if (run && typeof run.catch === "function") {
    void run.catch(() => undefined);
  }
}

function isHeroVideoPlaying(video: HTMLVideoElement): boolean {
  if (video.ended || video.paused) return false;
  if (video.readyState >= 2) return true;
  return video.currentTime > 0;
}

export type HeroAutoplayBindOptions = {
  /**
   * Skip the synchronous play() so a parser-inserted muted clip can start.
   * If the clip is already buffered and still paused, play immediately.
   */
  deferUntilReady?: boolean;
};

/**
 * Pause inactive carousel slides; keep an already parser-started clip playing.
 * Does not listen for clicks/keys — those only mask a failed first autoplay.
 */
export function bindMutedHeroVideoAutoplay(
  video: HTMLVideoElement,
  shouldPlay: boolean,
  options?: HeroAutoplayBindOptions,
): () => void {
  if (!shouldPlay) {
    pauseHeroVideo(video);
    return () => undefined;
  }

  let disposed = false;

  const attempt = () => {
    if (disposed) return;
    if (video.ended && !video.loop) return;
    if (isHeroVideoPlaying(video)) return;
    playMuted(video);
  };

  const deferUntilReady = Boolean(options?.deferUntilReady);
  if (!deferUntilReady || video.readyState >= 2 || isHeroVideoPlaying(video)) {
    attempt();
  }
  video.addEventListener("loadeddata", attempt);
  video.addEventListener("canplay", attempt);
  video.addEventListener("canplaythrough", attempt);
  video.addEventListener("playing", attempt);
  video.addEventListener("pause", attempt);
  video.addEventListener("ended", attempt);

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

  const retryMs = 350;
  const retryLimit = 12;
  let retries = 0;
  const retryId = globalThis.setInterval(() => {
    if (disposed || isHeroVideoPlaying(video) || retries++ >= retryLimit) {
      globalThis.clearInterval(retryId);
      return;
    }
    attempt();
  }, retryMs);

  return () => {
    disposed = true;
    globalThis.clearInterval(retryId);
    video.removeEventListener("loadeddata", attempt);
    video.removeEventListener("canplay", attempt);
    video.removeEventListener("canplaythrough", attempt);
    video.removeEventListener("playing", attempt);
    video.removeEventListener("pause", attempt);
    video.removeEventListener("ended", attempt);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onVisibility);
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pageshow", onPageShow);
    }
  };
}

/** Safari/Chrome often leave a paused video blank at t=0; a tiny seek paints a poster. */
const PREVIEW_FRAME_SECONDS = 0.05;

function showPreviewFrame(video: HTMLVideoElement): void {
  if (video.readyState < 1) return;
  if (video.currentTime >= PREVIEW_FRAME_SECONDS) return;
  try {
    video.currentTime = PREVIEW_FRAME_SECONDS;
  } catch {
    /* seek before metadata */
  }
}

export type ServiceResultVideoMode = boolean | { play?: boolean; warm?: boolean };

function resolveServiceResultVideoMode(mode: ServiceResultVideoMode): { play: boolean; warm: boolean } {
  if (typeof mode === "boolean") return { play: mode, warm: false };
  return { play: Boolean(mode.play), warm: Boolean(mode.warm) };
}

function muteInlineWithoutAutoplay(video: HTMLVideoElement): void {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.autoplay = false;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "true");
  video.removeAttribute("autoplay");
}

/** Buffer a poster frame without calling play() — play() steals the page autoplay slot. */
function bindPausedPreview(video: HTMLVideoElement): () => void {
  muteInlineWithoutAutoplay(video);
  video.preload = "auto";
  video.pause();
  showPreviewFrame(video);
  const onReady = () => showPreviewFrame(video);
  video.addEventListener("loadeddata", onReady);
  video.addEventListener("loadedmetadata", onReady);
  video.addEventListener("canplay", onReady);
  return () => {
    video.removeEventListener("loadeddata", onReady);
    video.removeEventListener("loadedmetadata", onReady);
    video.removeEventListener("canplay", onReady);
  };
}

/**
 * Service-card / admin-grid videos: play while visible, otherwise keep a poster frame.
 * Changing the autoPlay attribute on an already-mounted video does not start playback.
 * `{ warm: true }` pre-decodes the next clip in the carousel queue.
 */
export function bindServiceResultVideo(video: HTMLVideoElement, mode: ServiceResultVideoMode = false): () => void {
  const { play } = resolveServiceResultVideoMode(mode);
  video.controls = false;
  video.setAttribute("controlslist", "nofullscreen nodownload noremoteplayback");
  try {
    video.disableRemotePlayback = true;
  } catch {
    /* not supported */
  }

  if (play) {
    primeMutedHeroVideo(video);
    video.preload = "auto";
    try {
      video.currentTime = 0;
    } catch {
      /* seek before metadata */
    }
    return bindMutedHeroVideoAutoplay(video, true);
  }

  return bindPausedPreview(video);
}
