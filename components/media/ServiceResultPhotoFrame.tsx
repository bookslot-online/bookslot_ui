"use client";

import { BookslotImage } from "@/components/public/BookslotImage";
import { ServiceResultVideo } from "@/components/media/ServiceResultVideo";
import { isHeroVideo } from "@/lib/bookslot/assetUrl";
import {
  sanitizeServiceResultPhotoLayout,
  type ServiceResultPhotoLayout,
} from "@/lib/bookslot/serviceResultPhotoLayout";
import { heroCoverClass } from "@/lib/csp/styleClasses";

export function ServiceResultPhotoFrame({
  src,
  layout,
  alt,
  sizes,
  onLoad,
  className,
  autoPlay = false,
  warm = false,
  loop = true,
  onEnded,
}: {
  src: string;
  layout?: ServiceResultPhotoLayout | null;
  alt: string;
  sizes?: string;
  onLoad?: (size: { width: number; height: number }) => void;
  className?: string;
  autoPlay?: boolean;
  warm?: boolean;
  loop?: boolean;
  onEnded?: () => void;
}) {
  const normalized = sanitizeServiceResultPhotoLayout(layout);
  const coverClass = heroCoverClass(normalized.focusX, normalized.focusY, normalized.scale);
  const isBlob = src.startsWith("blob:");
  const video = isHeroVideo(src);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className ?? ""}`}>
      <div className={`absolute inset-0 ${coverClass}`}>
        {video ? (
          <ServiceResultVideo
            src={src}
            className={`absolute inset-0 size-full object-cover ${coverClass}`}
            autoPlay={autoPlay}
            warm={warm}
            loop={loop}
            onLoad={onLoad}
            onEnded={onEnded}
          />
        ) : isBlob ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className={`absolute inset-0 size-full object-cover ${coverClass}`}
            draggable={false}
            onLoad={(event) => {
              const width = event.currentTarget.naturalWidth;
              const height = event.currentTarget.naturalHeight;
              if (width > 0 && height > 0) onLoad?.({ width, height });
            }}
          />
        ) : (
          <BookslotImage
            src={src}
            alt={alt}
            fit="cover"
            sizes={sizes}
            className={coverClass}
            onLoad={onLoad}
          />
        )}
      </div>
    </div>
  );
}
