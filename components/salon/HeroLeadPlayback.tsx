"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { bindMutedHeroVideoAutoplay, pauseHeroVideo, primeMutedHeroVideo } from "@/lib/bookslot/heroVideoPlayback";

/**
 * Owns pause/resume for a server-rendered hero <video>.
 * First mount must not call play() — that rejects without a gesture and
 * cancels parser muted autoplay.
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
  const seenActiveRef = useRef<boolean | null>(null);
  const stopRef = useRef<() => void>(() => undefined);
  onEndedRef.current = onEnded;
  onMediaSizeRef.current = onMediaSize;

  useLayoutEffect(() => {
    const video = hostRef.current?.querySelector("video");
    if (!video) return;

    const onEndedNative = () => onEndedRef.current();
    const onMeta = () => {
      onMediaSizeRef.current?.({ width: video.videoWidth, height: video.videoHeight });
    };
    primeMutedHeroVideo(video);
    video.addEventListener("ended", onEndedNative);
    video.addEventListener("loadedmetadata", onMeta);
    if (video.videoWidth > 0) onMeta();

    const firstPaint = seenActiveRef.current === null;
    seenActiveRef.current = active;
    stopRef.current();
    stopRef.current = () => undefined;

    if (!active) {
      pauseHeroVideo(video);
    } else if (!firstPaint) {
      stopRef.current = bindMutedHeroVideoAutoplay(video, true);
    }

    return () => {
      video.removeEventListener("ended", onEndedNative);
      video.removeEventListener("loadedmetadata", onMeta);
      stopRef.current();
      stopRef.current = () => undefined;
    };
  }, [active]);

  return (
    <div ref={hostRef} className="absolute inset-0 size-full">
      {children}
    </div>
  );
}
