"use client";

import Image from "next/image";

function isOptimizableSrc(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const u = new URL(src);
    return u.protocol === "https:" || u.hostname === "localhost";
  } catch {
    return false;
  }
}

export function BookslotImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 50vw, 33vw",
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (!src) {
    return <div className={className} role="img" aria-label={alt} />;
  }

  if (!isOptimizableSrc(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={className} loading="lazy" />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={`object-cover ${className ?? ""}`}
      sizes={sizes}
      priority={priority}
    />
  );
}