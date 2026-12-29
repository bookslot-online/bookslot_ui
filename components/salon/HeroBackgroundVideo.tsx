"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { heroAutoplaySrcDoc } from "@/lib/bookslot/heroAutoplaySrcDoc";
import {
  bindMutedHeroVideoAutoplay,
  bindServiceResultVideo,
  pauseHeroVideo,
  primeMutedHeroVideo,
} from "@/lib/bookslot/heroVideoPlayback";
import type { HeroFit } from "@/lib/bookslot/heroSlideLayout";

export function HeroBackgroundVideo({
  src,
  active,
  loop,
  fit = "contain",
  still = false,
  onEnded,
  onMediaSize,
}: {
  src: string;
  active: boolean;
  loop?: boolean;
  fit?: HeroFit;
  /** Blurred duplicate of the sharp clip — must not consume the page autoplay slot. */
  still?: boolean;
  onEnded?: () => void;
  onMediaSize?: (size: { width: number; height: number }) => void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onEndedRef = useRef(onEnded);
  const onMediaSizeRef = useRef(onMediaSize);
  onEndedRef.current = onEnded;
  onMediaSizeRef.current = onMediaSize;

  const srcUrl = resolveBookslotSrc(src);
  const markup = useMemo(
    () =>
      heroAutoplaySrcDoc({
        src: srcUrl,
        objectFit: fit === "cover" ? "cover" : "contain",
        loop,
        autoplay: !still,
      }),
    [srcUrl, fit, loop, still],
  );

  useLayoutEffect(() => {
    const video = hostRef.current?.querySelector("video");
    if (!video) return;

    const onEndedNative = () => onEndedRef.current?.();
    const onMeta = () => {
      onMediaSizeRef.current?.({ width: video.videoWidth, height: video.videoHeight });
    };

    let stop: () => void;
    if (still) {
      if (active) {
        stop = bindServiceResultVideo(video, { play: false, warm: true });
      } else {
        pauseHeroVideo(video);
        stop = () => undefined;
      }
    } else {
      primeMutedHeroVideo(video);
      video.autoplay = active;
      stop = bindMutedHeroVideoAutoplay(video, active);
    }
    video.addEventListener("ended", onEndedNative);
    video.addEventListener("loadedmetadata", onMeta);
    if (video.videoWidth > 0) onMeta();

    return () => {
      video.removeEventListener("ended", onEndedNative);
      video.removeEventListener("loadedmetadata", onMeta);
      stop();
    };
  }, [markup, active, still]);

  return (
    <div
      ref={hostRef}
      className="absolute inset-0 size-full"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
