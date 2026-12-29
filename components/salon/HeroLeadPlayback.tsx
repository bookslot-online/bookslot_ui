"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { bindMutedHeroVideoAutoplay, pauseHeroVideo, primeMutedHeroVideo } from "@/lib/bookslot/heroVideoPlayback";

const VIDEO_FIND_FRAMES = 30;

/**
 * Owns pause/resume for a server-rendered hero <video>.
 * First mount must not call play() until the element has data — an early
 * rejection cancels parser muted autoplay. If the parser never starts the
 * clip, bindMutedHeroVideoAutoplay still plays once canplay/readyState allow it.
 */
export function HeroLeadPlayback({
  children,
  active,
  onEnded,
  onMediaSize,
}: {
  children: ReactNode;
  active: boolean;
  onEnded: () => void;
  onMediaSize?: (size: { width: number; height: number }) => void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onEndedRef = useRef(onEnded);
  const onMediaSizeRef = useRef(onMediaSize);
  onEndedRef.current = onEnded;
  onMediaSizeRef.current = onMediaSize;

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let frames = 0;
    let stop: () => void = () => undefined;
    let video: HTMLVideoElement | null = null;

    const onEndedNative = () => onEndedRef.current();
    const onMeta = () => {
      if (!video) return;
      onMediaSizeRef.current?.({ width: video.videoWidth, height: video.videoHeight });
    };

    const attach = () => {
      if (cancelled) return;
      const found = host.querySelector("video");
      if (!found) {
        if (frames++ < VIDEO_FIND_FRAMES) requestAnimationFrame(attach);
        return;
      }
      video = found;
      primeMutedHeroVideo(found);
      found.addEventListener("ended", onEndedNative);
      found.addEventListener("loadedmetadata", onMeta);
      if (found.videoWidth > 0) onMeta();
      if (!active) {
        pauseHeroVideo(found);
        return;
      }
      stop = bindMutedHeroVideoAutoplay(found, true, { deferUntilReady: true });
    };

    attach();

    return () => {
      cancelled = true;
      stop();
      video?.removeEventListener("ended", onEndedNative);
      video?.removeEventListener("loadedmetadata", onMeta);
    };
  }, [active]);

  return (
    <div ref={hostRef} className="absolute inset-0 size-full">
      {children}
    </div>
  );
}
