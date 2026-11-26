"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { resolveBookslotSrc, usesNextImageOptimizer } from "@/lib/bookslot/assetUrl";

export function BookslotImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 50vw, 33vw",
  priority,
  fit = "cover",
  style,
  onLoad,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fit?: "cover" | "contain";
  style?: CSSProperties;
  onLoad?: (size: { width: number; height: number }) => void;
}) {
  if (!src) {
    return <div className={className} role="img" aria-label={alt} />;
  }

  const resolved = resolveBookslotSrc(src);
  const objectFit = fit === "contain" ? "object-contain" : "object-cover";
  const fillClass = `absolute inset-0 size-full ${objectFit} ${className ?? ""}`;

  function reportSize(width: number, height: number) {
    if (width > 0 && height > 0) onLoad?.({ width, height });
  }

  if (!usesNextImageOptimizer(src, resolved)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolved}
        alt={alt}
        className={fillClass}
        style={style}
        loading={priority ? "eager" : "lazy"}
        onLoad={(event) => reportSize(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)}
      />
    );
  }

  return (
    <Image
      src={resolved}
      alt={alt}
      fill
      className={`${objectFit} ${className ?? ""}`}
      style={style}
      sizes={sizes}
      priority={priority}
      onLoad={(event) => reportSize(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)}
    />
  );
}