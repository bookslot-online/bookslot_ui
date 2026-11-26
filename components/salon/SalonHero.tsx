"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { BookslotImage } from "@/components/public/BookslotImage";
import { isHeroVideo, resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { heroMediaLayers } from "@/lib/bookslot/heroMediaLayout";
import { useBooking } from "./booking/BookingContext";
import {
  HERO_COPY_DEFAULT_X,
  HERO_COPY_DEFAULT_Y,
  heroCopyStackStyle,
  nudgeHeroCopyPercent,
  pointerToHeroCopyPercent,
  normalizeHeroCopyPercent,
} from "@/lib/bookslot/heroCopyPosition";
import {
  heroTextStyleVars,
  normalizeHeroTextColor,
  normalizeHeroTextMode,
  normalizeHeroTextSize,
  type HeroTextMode,
  type HeroTextSize,
} from "@/lib/bookslot/heroTextStyle";

const IMAGE_MS = 6500;

function HeroSlide({
  src,
  active,
  priority,
  loop,
  fit = "contain",
  onEnded,
}: {
  src: string;
  active: boolean;
  priority?: boolean;
  loop?: boolean;
  fit?: "cover" | "contain";
  onEnded: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    if (active) {
      void node.play().catch(() => undefined);
    } else {
      node.pause();
      node.currentTime = 0;
    }
  }, [active]);

  if (isHeroVideo(src)) {
    return (
      <video
        ref={videoRef}
        src={resolveBookslotSrc(src)}
        className={`absolute inset-0 size-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
        muted
        playsInline
        loop={loop}
        preload={active ? "auto" : "metadata"}
        onEnded={onEnded}
      />
    );
  }

  return (
    <BookslotImage
      src={src}
      alt=""
      fit={fit}
      className={fit === "contain" ? "object-contain" : "object-cover"}
      priority={priority}
      sizes="100vw"
    />
  );
}

export function SalonHero({
  title,
  tagline,
  city,
  heroSrc,
  heroSources,
  copy,
  textMode,
  textSize,
  textColor,
  copyX,
  copyY,
  preview = false,
  layoutEditable = false,
  copyPositionLabel,
  onCopyPositionChange,
}: {
  title: string;
  tagline?: string;
  city?: string;
  heroSrc?: string | null;
  heroSources?: string[] | null;
  copy: UiCopy;
  textMode?: string | null;
  textSize?: string | null;
  textColor?: string | null;
  copyX?: number | null;
  copyY?: number | null;
  preview?: boolean;
  layoutEditable?: boolean;
  copyPositionLabel?: string;
  onCopyPositionChange?: (point: { x: number; y: number }) => void;
}) {
  const mode: HeroTextMode = normalizeHeroTextMode(textMode);
  const size: HeroTextSize = normalizeHeroTextSize(textSize);
  const color = normalizeHeroTextColor(textColor, mode);
  const copyLeft = normalizeHeroCopyPercent(copyX, HERO_COPY_DEFAULT_X);
  const copyTop = normalizeHeroCopyPercent(copyY, HERO_COPY_DEFAULT_Y);
  const stackStyle = heroCopyStackStyle(copyLeft, copyTop);
  const { open } = useBooking();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stackRef = useRef<HTMLDivElement | null>(null);
  const grabOffsetRef = useRef({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const [grabbed, setGrabbed] = useState(false);
  const livePointRef = useRef({ x: copyLeft, y: copyTop });
  livePointRef.current = { x: copyLeft, y: copyTop };
  const canEditLayout = Boolean(preview && layoutEditable);
  const slides = (heroSources?.filter(Boolean) ?? []).length
    ? heroSources!.filter(Boolean)
    : heroSrc
      ? [heroSrc]
      : [];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const pointerX = useRef<number | null>(null);
  const count = slides.length;
  const current = count ? index % count : 0;
  const go = useCallback(
    (delta: number) => {
      if (count < 2) return;
      setIndex((value) => (value + delta + count) % count);
    },
    [count],
  );

  const emitCopyPoint = useCallback(
    (point: { x: number; y: number }) => {
      livePointRef.current = point;
      onCopyPositionChange?.(point);
    },
    [onCopyPositionChange],
  );

  const pointFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const heroEl = sectionRef.current;
      const stackEl = stackRef.current;
      if (!heroEl || !stackEl) return null;
      const hero = heroEl.getBoundingClientRect();
      const card = stackEl.getBoundingClientRect();
      return pointerToHeroCopyPercent({
        clientX,
        clientY,
        hero: { left: hero.left, top: hero.top, width: hero.width, height: hero.height },
        card: { width: card.width, height: card.height },
        grabOffsetX: grabOffsetRef.current.x,
        grabOffsetY: grabOffsetRef.current.y,
      });
    },
    [],
  );

  useEffect(() => {
    if (count < 2 || paused) return;
    const src = slides[current];
    if (isHeroVideo(src)) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setTimeout(() => go(1), IMAGE_MS);
    return () => window.clearTimeout(timer);
  }, [count, current, go, paused, slides]);

  return (
    <section
      ref={sectionRef}
      className={`salon-hero-cinematic${preview ? " h-full min-h-full" : ""}`}
      data-hero-mode={mode}
      data-hero-size={size}
      data-preview={preview ? "true" : undefined}
      style={heroTextStyleVars(mode, size, color)}
      aria-labelledby={preview ? "salon-name-preview" : "salon-name"}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onPointerDown={(event) => {
        pointerX.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (pointerX.current == null) return;
        const delta = event.clientX - pointerX.current;
        pointerX.current = null;
        if (delta > 48) go(-1);
        else if (delta < -48) go(1);
      }}
    >
      <div className="salon-hero-cinematic-media" aria-hidden>
        {slides.length ? (
          slides.map((src, i) => {
            const layers = heroMediaLayers(src, i === current);
            return (
            <div
              key={`${src}:${i}`}
              className={`absolute inset-0 transition-opacity duration-700 ${i === current ? "opacity-100" : "opacity-0"}`}
              aria-hidden={i !== current}
            >
              {layers.bloom ? (
                <div className={`salon-hero-bloom${layers.kenBurns ? " salon-hero-bloom--ken" : ""}`} aria-hidden>
                  <BookslotImage src={src} alt="" fit="cover" className="object-cover" sizes="100vw" />
                </div>
              ) : null}
              <div className="salon-hero-sharp">
                <HeroSlide
                  src={src}
                  active={i === current}
                  priority={i === 0}
                  loop={count < 2}
                  fit="contain"
                  onEnded={() => {
                    if (i === current) go(1);
                  }}
                />
              </div>
            </div>
            );
          })
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)] via-[color-mix(in_srgb,var(--accent)_40%,#1a1410)] to-[#1a1410]" />
        )}
      </div>
      <div className="salon-hero-cinematic-scrim" aria-hidden />

      {count > 1 ? (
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

      <div className="salon-hero-copy" suppressHydrationWarning>
        <div
          ref={stackRef}
          className={`salon-hero-copy-stack${canEditLayout ? " salon-hero-copy-stack--editable" : ""}`}
          style={stackStyle}
          tabIndex={canEditLayout ? 0 : undefined}
          aria-label={canEditLayout ? copyPositionLabel : undefined}
          aria-grabbed={canEditLayout ? grabbed : undefined}
          onPointerDown={(event) => {
            if (!canEditLayout) return;
            event.stopPropagation();
            const stack = stackRef.current;
            if (!stack) return;
            const rect = stack.getBoundingClientRect();
            grabOffsetRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
            draggingRef.current = true;
            setGrabbed(true);
            stack.setPointerCapture(event.pointerId);
            const next = pointFromPointer(event.clientX, event.clientY);
            if (next) emitCopyPoint(next);
          }}
          onPointerMove={(event) => {
            if (!canEditLayout || !draggingRef.current) return;
            event.stopPropagation();
            const next = pointFromPointer(event.clientX, event.clientY);
            if (next) emitCopyPoint(next);
          }}
          onPointerUp={(event) => {
            if (!canEditLayout) return;
            event.stopPropagation();
            draggingRef.current = false;
            setGrabbed(false);
            try {
              stackRef.current?.releasePointerCapture(event.pointerId);
            } catch {
              /* already released */
            }
            const next = pointFromPointer(event.clientX, event.clientY) ?? livePointRef.current;
            emitCopyPoint(next);
          }}
          onPointerCancel={(event) => {
            if (!canEditLayout) return;
            event.stopPropagation();
            draggingRef.current = false;
            setGrabbed(false);
            try {
              stackRef.current?.releasePointerCapture(event.pointerId);
            } catch {
              /* already released */
            }
            emitCopyPoint(livePointRef.current);
          }}
          onKeyDown={(event) => {
            if (!canEditLayout) return;
            const step = event.shiftKey ? 8 : 2;
            let { x, y } = livePointRef.current;
            if (event.key === "ArrowLeft") x = nudgeHeroCopyPercent(x, -step);
            else if (event.key === "ArrowRight") x = nudgeHeroCopyPercent(x, step);
            else if (event.key === "ArrowUp") y = nudgeHeroCopyPercent(y, -step);
            else if (event.key === "ArrowDown") y = nudgeHeroCopyPercent(y, step);
            else return;
            event.preventDefault();
            emitCopyPoint({ x, y });
          }}
        >
        {copy.heroKicker.trim() ? (
          <p className="salon-hero-kicker salon-hero-kicker--on-media" suppressHydrationWarning>
            {copy.heroKicker}
          </p>
        ) : null}
        <h1
          id={preview ? "salon-name-preview" : "salon-name"}
          className="salon-hero-title salon-hero-title--on-media max-w-3xl"
          suppressHydrationWarning
        >
          {title}
        </h1>
        {tagline ? <p className="salon-hero-tagline">{tagline}</p> : null}
        {city ? <p className="salon-hero-city">{city}</p> : null}
        <div className="salon-hero-actions">
          <button
            type="button"
            className="btn-primary btn-primary--lux btn-primary--invite"
            style={{ "--invite-delay": "0.15s" } as CSSProperties}
            onClick={() => {
              if (!preview) open();
            }}
            tabIndex={preview ? -1 : undefined}
          >
            {copy.scrollToBook}
          </button>
          {preview ? (
            <span className="btn-secondary btn-secondary--on-media">{copy.services}</span>
          ) : (
            <a href="#services" className="btn-secondary btn-secondary--on-media">
              {copy.services}
            </a>
          )}
        </div>
        {copy.flowHint.trim() ? (
          <p className="salon-hero-hint" suppressHydrationWarning>
            {copy.flowHint}
          </p>
        ) : null}
        </div>
      </div>
      {count > 1 ? (
        <div className="salon-hero-dots" role="tablist" aria-label={copy.heroNext}>
          {slides.map((src, i) => (
            <button
              key={`${src}-dot-${i}`}
              type="button"
              role="tab"
              aria-selected={i === current}
              className={`salon-hero-dot ${i === current ? "salon-hero-dot--active" : ""}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
