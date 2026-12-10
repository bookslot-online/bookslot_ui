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

/** Safari/Chrome often leave a paused video blank at t=0; a tiny seek paints a poster. */
const PREVIEW_FRAME_SECONDS = 0.05;

function showPreviewFrame(video: HTMLVideoElement): void {
  if (video.readyState < 2) return;
  if (video.currentTime > 0) return;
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

function parkWarmedVideo(video: HTMLVideoElement): void {
  video.pause();
  try {
    video.currentTime = 0;
  } catch {
    /* seek before metadata */
  }
  showPreviewFrame(video);
}

/**
 * Decode the next clip so switching onto it can `play()` without a network wait.
 * Pulses muted play then parks at the start — does not leave the standby clip running.
 */
function warmServiceResultVideo(video: HTMLVideoElement): () => void {
  let disposed = false;
  let pulsed = false;

  const pulse = () => {
    if (disposed || pulsed) return;
    if (video.readyState < 2) return;
    pulsed = true;
    primeMutedHeroVideo(video);
    video.autoplay = false;
    const run = video.play();
    const park = () => {
      if (disposed) return;
      parkWarmedVideo(video);
    };
    if (run && typeof run.then === "function") {
      void run.then(park, park);
    } else {
      park();
    }
  };

  pulse();
  video.addEventListener("loadeddata", pulse);
  video.addEventListener("canplay", pulse);
  video.addEventListener("canplaythrough", pulse);
  return () => {
    disposed = true;
    video.removeEventListener("loadeddata", pulse);
    video.removeEventListener("canplay", pulse);
    video.removeEventListener("canplaythrough", pulse);
  };
}

/**
 * Service-card / admin-grid videos: play while visible, otherwise keep a poster frame.
 * Changing the autoPlay attribute on an already-mounted video does not start playback.
 * `{ warm: true }` pre-decodes the next clip in the carousel queue.
 */
export function bindServiceResultVideo(video: HTMLVideoElement, mode: ServiceResultVideoMode = false): () => void {
  const { play, warm } = resolveServiceResultVideoMode(mode);
  primeMutedHeroVideo(video);
  video.controls = false;
  video.preload = play || warm ? "auto" : "metadata";
  video.setAttribute("controlslist", "nofullscreen nodownload noremoteplayback");
  try {
    video.disableRemotePlayback = true;
  } catch {
    /* not supported */
  }

  if (play) {
    video.autoplay = true;
    try {
      video.currentTime = 0;
    } catch {
      /* seek before metadata */
    }
    return bindMutedHeroVideoAutoplay(video, true);
  }

  if (warm) {
    return warmServiceResultVideo(video);
  }

  video.autoplay = false;
  video.pause();
  showPreviewFrame(video);
  const onReady = () => showPreviewFrame(video);
  video.addEventListener("loadeddata", onReady);
  video.addEventListener("loadedmetadata", onReady);
  return () => {
    video.removeEventListener("loadeddata", onReady);
    video.removeEventListener("loadedmetadata", onReady);
  };
}
