"use client";

import { useLayoutEffect, useRef } from "react";
import { resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { bindServiceResultVideo } from "@/lib/bookslot/heroVideoPlayback";

export function ServiceResultVideo({
  src,
  className,
  autoPlay = false,
  warm = false,
  loop = true,
  onLoad,
  onEnded,
}: {
  src: string;
  className?: string;
  autoPlay?: boolean;
  /** Decode and buffer this clip so the next carousel step can start without waiting. */
  warm?: boolean;
  loop?: boolean;
  onLoad?: (size: { width: number; height: number }) => void;
  onEnded?: () => void;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const onLoadRef = useRef(onLoad);
  const onEndedRef = useRef(onEnded);
  onLoadRef.current = onLoad;
  onEndedRef.current = onEnded;

  useLayoutEffect(() => {
    const video = ref.current;
    if (!video) return;
    const onMeta = () => {
      const width = video.videoWidth;
      const height = video.videoHeight;
      if (width > 0 && height > 0) onLoadRef.current?.({ width, height });
    };
    const onEndedNative = () => onEndedRef.current?.();
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("ended", onEndedNative);
    if (video.videoWidth > 0) onMeta();
    const stop = bindServiceResultVideo(video, { play: autoPlay, warm: warm && !autoPlay });
    return () => {
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("ended", onEndedNative);
      stop();
    };
  }, [src, autoPlay, warm]);

  return (
    <video
      ref={ref}
      src={resolveBookslotSrc(src)}
      className={`bookslot-result-video ${className ?? ""}`}
      muted
      playsInline
      loop={loop}
      preload="auto"
      controls={false}
      disableRemotePlayback
      controlsList="nofullscreen nodownload noremoteplayback"
    />
  );
}
