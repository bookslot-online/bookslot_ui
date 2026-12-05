"use client";

import { useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import { resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { heroAutoplaySrcDoc } from "@/lib/bookslot/heroAutoplaySrcDoc";
import { bindMutedHeroVideoAutoplay, primeMutedHeroVideo } from "@/lib/bookslot/heroVideoPlayback";
import type { HeroFit } from "@/lib/bookslot/heroSlideLayout";

export function HeroBackgroundVideo({
  src,
  active,
  loop,
  fit = "contain",
  style,
  onEnded,
  onMediaSize,
}: {
  src: string;
  active: boolean;
  loop?: boolean;
  fit?: HeroFit;
  style?: CSSProperties;
  onEnded: () => void;
  onMediaSize?: (size: { width: number; height: number }) => void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onEndedRef = useRef(onEnded);
  const onMediaSizeRef = useRef(onMediaSize);
  onEndedRef.current = onEnded;
  onMediaSizeRef.current = onMediaSize;

  const srcUrl = resolveBookslotSrc(src);
  const objectPosition = typeof style?.objectPosition === "string" ? style.objectPosition : undefined;
  const markup = useMemo(
    () =>
      heroAutoplaySrcDoc({
        src: srcUrl,
        objectFit: fit === "cover" ? "cover" : "contain",
        objectPosition,
        loop,
      }),
    [srcUrl, fit, objectPosition, loop],
  );

  useLayoutEffect(() => {
    const video = hostRef.current?.querySelector("video");
    if (!video) return;

    const onEndedNative = () => onEndedRef.current();
    const onMeta = () => {
      onMediaSizeRef.current?.({ width: video.videoWidth, height: video.videoHeight });
    };

    primeMutedHeroVideo(video);
    video.autoplay = active;
    const stop = bindMutedHeroVideoAutoplay(video, active);
    video.addEventListener("ended", onEndedNative);
    video.addEventListener("loadedmetadata", onMeta);
    if (video.videoWidth > 0) onMeta();

    return () => {
      video.removeEventListener("ended", onEndedNative);
      video.removeEventListener("loadedmetadata", onMeta);
      stop();
    };
  }, [markup, active]);

  return (
    <div
      ref={hostRef}
      className="absolute inset-0 size-full"
      style={style}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
