"use client";

import { useCallback, useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ServiceResultPhotoFrame } from "@/components/media/ServiceResultPhotoFrame";
import { ServiceResultVideo } from "@/components/media/ServiceResultVideo";
import { BookslotImage } from "@/components/public/BookslotImage";
import { isHeroVideo } from "@/lib/bookslot/assetUrl";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { type ServiceResultPhotoLayout } from "@/lib/bookslot/serviceResultPhotoLayout";
import { serviceCarouselVideoLoops, warmedVideoIndexes } from "@/lib/bookslot/serviceCarouselQueue";

const IMAGE_MS = 6500;

export function ServicePhotoCarousel({
  photos,
  layouts,
  alt,
  copy,
}: {
  photos: string[];
  layouts?: ServiceResultPhotoLayout[];
  alt: string;
  copy: UiCopy;
}) {
  const labelId = useId();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pointerX = useRef<number | null>(null);
  const dragged = useRef(false);
  const count = photos.length;
  const current = count ? index % count : 0;
  const go = useCallback(
    (delta: number) => {
      if (count < 2) return;
      setIndex((value) => (value + delta + count) % count);
    },
    [count],
  );
  const videoLoops = serviceCarouselVideoLoops(count);
  const onVideoEnded = useCallback(() => {
    if (!videoLoops) go(1);
  }, [go, videoLoops]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || lightbox) return;
    if (isHeroVideo(photos[current] ?? "")) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setTimeout(() => go(1), IMAGE_MS);
    return () => window.clearTimeout(timer);
  }, [count, current, go, paused, lightbox, photos]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, go]);

  function onPointerDown(event: PointerEvent) {
    pointerX.current = event.clientX;
    dragged.current = false;
  }

  function onPointerUp(event: PointerEvent) {
    if (pointerX.current == null) return;
    const delta = event.clientX - pointerX.current;
    pointerX.current = null;
    if (delta > 48) {
      dragged.current = true;
      go(-1);
    } else if (delta < -48) {
      dragged.current = true;
      go(1);
    }
  }

  function openLightbox() {
    if (dragged.current) return;
    setLightbox(true);
  }

  if (!count) return <div className="salon-service-media-empty" aria-hidden />;

  const nav = count > 1;
  const warming = new Set(warmedVideoIndexes(photos, current));

  return (
    <>
      <div
        className="salon-service-carousel"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {photos.map((src, i) => (
          <div
            key={`${src}:${i}`}
            className={`salon-service-carousel-slide ${i === current ? "is-active" : ""} ${warming.has(i) ? "is-warm" : ""}`}
            aria-hidden={i !== current}
          >
            <ServiceResultPhotoFrame
              src={src}
              layout={layouts?.[i]}
              alt={i === current ? alt : ""}
              sizes="(max-width: 768px) 100vw, 70vw"
              autoPlay={i === current}
              warm={warming.has(i)}
              loop={videoLoops}
              onEnded={i === current ? onVideoEnded : undefined}
            />
          </div>
        ))}

        <button type="button" className="salon-service-carousel-open" onClick={openLightbox} aria-label={alt}>
          <span className="sr-only">{alt}</span>
        </button>

        {nav ? (
          <>
            <button
              type="button"
              className="salon-hero-nav salon-hero-nav--prev"
              aria-label={copy.heroPrev}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                go(-1);
              }}
            >
              <ChevronLeft size={22} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="salon-hero-nav salon-hero-nav--next"
              aria-label={copy.heroNext}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                go(1);
              }}
            >
              <ChevronRight size={22} strokeWidth={1.75} />
            </button>
            <div className="salon-service-carousel-dots" role="tablist" aria-label={copy.heroNext}>
              {photos.map((src, i) => (
                <button
                  key={`${src}-dot-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === current}
                  className={`salon-hero-dot ${i === current ? "salon-hero-dot--active" : ""}`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    setIndex(i);
                  }}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      {mounted && lightbox
        ? createPortal(
            <div
              className="salon-lightbox"
              role="dialog"
              aria-modal="true"
              aria-labelledby={labelId}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
            >
              <button
                type="button"
                className="salon-lightbox-backdrop"
                aria-label={copy.ariaClose}
                onClick={() => {
                  if (dragged.current) return;
                  setLightbox(false);
                }}
              />
              <p id={labelId} className="sr-only">
                {alt}
              </p>
              <div className="salon-lightbox-stage">
                {photos.map((src, i) => (
                  <div
                    key={`${src}:full:${i}`}
                    className={`salon-lightbox-slide ${i === current ? "is-active" : ""} ${warming.has(i) ? "is-warm" : ""}`}
                  >
                    {isHeroVideo(src) ? (
                      <ServiceResultVideo
                        src={src}
                        className="absolute inset-0 size-full object-contain"
                        autoPlay={i === current}
                        warm={warming.has(i)}
                        loop={videoLoops}
                        onEnded={i === current ? onVideoEnded : undefined}
                      />
                    ) : (
                      <BookslotImage
                        src={src}
                        alt={i === current ? alt : ""}
                        fit="contain"
                        sizes="100vw"
                      />
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="salon-lightbox-close"
                aria-label={copy.ariaClose}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => setLightbox(false)}
              >
                <X size={22} strokeWidth={1.75} />
              </button>
              {nav ? (
                <>
                  <button
                    type="button"
                    className="salon-hero-nav salon-hero-nav--prev"
                    aria-label={copy.heroPrev}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => go(-1)}
                  >
                    <ChevronLeft size={22} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className="salon-hero-nav salon-hero-nav--next"
                    aria-label={copy.heroNext}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => go(1)}
                  >
                    <ChevronRight size={22} strokeWidth={1.75} />
                  </button>
                </>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
