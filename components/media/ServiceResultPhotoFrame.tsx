"use client";

import { BookslotImage } from "@/components/public/BookslotImage";
import { ServiceResultVideo } from "@/components/media/ServiceResultVideo";
import { isHeroVideo } from "@/lib/bookslot/assetUrl";
import {
  sanitizeServiceResultPhotoLayout,
  serviceResultPhotoZoomStyle,
  type ServiceResultPhotoLayout,
} from "@/lib/bookslot/serviceResultPhotoLayout";

export function ServiceResultPhotoFrame({
  src,
  layout,
  alt,
  sizes,
  onLoad,
  className,
  autoPlay = false,
  warm = false,
}: {
  src: string;
  layout?: ServiceResultPhotoLayout | null;
  alt: string;
  sizes?: string;
  onLoad?: (size: { width: number; height: number }) => void;
  className?: string;
  autoPlay?: boolean;
  warm?: boolean;
}) {
  const normalized = sanitizeServiceResultPhotoLayout(layout);
  const objectPosition = `${normalized.focusX}% ${normalized.focusY}%`;
  const isBlob = src.startsWith("blob:");
  const video = isHeroVideo(src);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className ?? ""}`}>
      <div className="absolute inset-0" style={serviceResultPhotoZoomStyle(normalized)}>
        {video ? (
          <ServiceResultVideo
            src={src}
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition }}
            autoPlay={autoPlay}
            warm={warm}
            onLoad={onLoad}
          />
        ) : isBlob ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition }}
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
            style={{ objectPosition }}
            onLoad={onLoad}
          />
        )}
      </div>
    </div>
  );
}
