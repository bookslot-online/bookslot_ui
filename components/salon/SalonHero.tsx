"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { BookslotImage } from "@/components/public/BookslotImage";
import { isHeroVideo } from "@/lib/bookslot/assetUrl";
import { uniqueAssetPaths } from "@/lib/bookslot/uniqueAssetPaths";
import { heroMediaLayers } from "@/lib/bookslot/heroMediaLayout";
import { HeroBackgroundVideo } from "./HeroBackgroundVideo";
import { HeroLeadPlayback } from "./HeroLeadPlayback";
import { useBooking } from "./booking/BookingContext";
import {
  HERO_COPY_DEFAULT_X,
  HERO_COPY_DEFAULT_Y,
  nudgeHeroCopyPercent,
  pointerToHeroCopyPercent,
  normalizeHeroCopyPercent,
} from "@/lib/bookslot/heroCopyPosition";
import {
  alignHeroSlideLayouts,
  coverOverflow,
  defaultHeroSlideLayout,
  pointerToHeroFocusPercent,
  type HeroFit,
  type HeroSlideLayout,
} from "@/lib/bookslot/heroSlideLayout";
import { BrandThemeLink } from "@/components/theme/BrandThemeLink";
import { heroCopyStackClass, heroCoverClass } from "@/lib/csp/styleClasses";
import {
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
  onMediaSize,
}: {
  src: string;
  active: boolean;
  priority?: boolean;
  loop?: boolean;
  fit?: HeroFit;
  onEnded: () => void;
  onMediaSize?: (size: { width: number; height: number }) => void;
}) {
  if (isHeroVideo(src)) {
    return (
      <HeroBackgroundVideo
        src={src}
        active={active}
        loop={loop}
        fit={fit}
        onEnded={onEnded}
        onMediaSize={onMediaSize}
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
      onLoad={onMediaSize}
    />
  );
}

export function SalonHero({
  title,
  tagline,
  city,
  heroSrc,
  heroSources,
  heroLead,
  slideLayouts,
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
  onSlideLayoutChange,
  onActiveSlideChange,
}: {
  title: string;
  tagline?: string;
  city?: string;
  heroSrc?: string | null;
  heroSources?: string[] | null;
  heroLead?: ReactNode;
  slideLayouts?: HeroSlideLayout[] | null;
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
  onSlideLayoutChange?: (index: number, layout: HeroSlideLayout) => void;
  onActiveSlideChange?: (index: number) => void;
}) {
  const mode: HeroTextMode = normalizeHeroTextMode(textMode);
  const size: HeroTextSize = normalizeHeroTextSize(textSize);
  const color = normalizeHeroTextColor(textColor, mode);
  const copyLeft = normalizeHeroCopyPercent(copyX, HERO_COPY_DEFAULT_X);
  const copyTop = normalizeHeroCopyPercent(copyY, HERO_COPY_DEFAULT_Y);
  const stackClass = heroCopyStackClass(copyLeft, copyTop);
  const { open, bookingFlowEnabled } = useBooking();
  const sectionRef = useRef<HTMLElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const stackRef = useRef<HTMLDivElement | null>(null);
  const grabOffsetRef = useRef({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const panningRef = useRef(false);
  const panStartRef = useRef({
    focusX: 50,
    focusY: 50,
    clientX: 0,
    clientY: 0,
    extraW: 0,
    extraH: 0,
  });
  const [grabbed, setGrabbed] = useState(false);
  const livePointRef = useRef({ x: copyLeft, y: copyTop });
  livePointRef.current = { x: copyLeft, y: copyTop };
  const canEditLayout = Boolean(preview && layoutEditable);
  const slides = uniqueAssetPaths(heroSources?.length ? heroSources : heroSrc ? [heroSrc] : []);
  const layouts = alignHeroSlideLayouts(slides.length, slideLayouts);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const pointerX = useRef<number | null>(null);
  const naturalSizeRef = useRef<Record<number, { width: number; height: number }>>({});
  const count = slides.length;
  const current = count ? index % count : 0;
  const currentLayout = layouts[current] ?? defaultHeroSlideLayout();
  const canPan = canEditLayout && currentLayout.fit === "cover";
  const go = useCallback(
    (delta: number) => {
      if (count < 2) return;
      setIndex((value) => (value + delta + count) % count);
    },
    [count],
  );

  useEffect(() => {
    onActiveSlideChange?.(current);
  }, [current, onActiveSlideChange]);

  const emitCopyPoint = useCallback(
    (point: { x: number; y: number }) => {
      livePointRef.current = point;
      onCopyPositionChange?.(point);
    },
    [onCopyPositionChange],
  );

  const emitSlideLayout = useCallback(
    (next: HeroSlideLayout) => {
      onSlideLayoutChange?.(current, next);
    },
    [current, onSlideLayoutChange],
  );

  const pointFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const heroEl = copyRef.current ?? sectionRef.current;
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
      className={`salon-hero-cinematic hero-size-${size}${preview ? " h-full min-h-full" : ""}`}
      data-hero-mode={mode}
      data-hero-size={size}
      data-preview={preview ? "true" : undefined}
      aria-labelledby={preview ? "salon-name-preview" : "salon-name"}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onPointerDown={(event) => {
        pointerX.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (panningRef.current) return;
        if (pointerX.current == null) return;
        const delta = event.clientX - pointerX.current;
        pointerX.current = null;
        if (delta > 48) go(-1);
        else if (delta < -48) go(1);
      }}
    >
      <BrandThemeLink heroText={color} />
      <div
        className={`salon-hero-cinematic-media${canPan ? " salon-hero-cinematic-media--pan" : ""}`}
        aria-hidden={!canPan}
        onPointerDown={(event) => {
          if (!canPan || !sectionRef.current) return;
          event.stopPropagation();
          const box = sectionRef.current.getBoundingClientRect();
          const natural = naturalSizeRef.current[current] ?? { width: box.width, height: box.height };
          const overflow = coverOverflow(box, natural);
          panStartRef.current = {
            focusX: currentLayout.focusX,
            focusY: currentLayout.focusY,
            clientX: event.clientX,
            clientY: event.clientY,
            extraW: overflow.extraW,
            extraH: overflow.extraH,
          };
          panningRef.current = true;
          (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!canPan || !panningRef.current) return;
          event.stopPropagation();
          const next = pointerToHeroFocusPercent({
            startFocusX: panStartRef.current.focusX,
            startFocusY: panStartRef.current.focusY,
            startClientX: panStartRef.current.clientX,
            startClientY: panStartRef.current.clientY,
            clientX: event.clientX,
            clientY: event.clientY,
            extraW: panStartRef.current.extraW,
            extraH: panStartRef.current.extraH,
          });
          emitSlideLayout({ ...currentLayout, ...next });
        }}
        onPointerUp={(event) => {
          if (!canPan) return;
          event.stopPropagation();
          panningRef.current = false;
          pointerX.current = null;
          try {
            (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
          } catch {
            /* already released */
          }
        }}
        onPointerCancel={() => {
          panningRef.current = false;
        }}
      >
        {slides.length ? (
          slides.map((src, i) => {
            const layout = layouts[i] ?? defaultHeroSlideLayout();
            const layers = heroMediaLayers(src, i === current, layout.fit);
            return (
            <div
              key={`${src}:${i}`}
              className={`absolute inset-0 transition-opacity duration-700 ${i === current ? "opacity-100" : "pointer-events-none opacity-0"}`}
              aria-hidden={i !== current}
            >
              {layers.bloom ? (
                <div className={`salon-hero-bloom${layers.kenBurns ? " salon-hero-bloom--ken" : ""}`} aria-hidden>
                  {isHeroVideo(src) ? (
                    <HeroBackgroundVideo
                      src={src}
                      active={i === current}
                      still
                      loop={count < 2}
                      fit="cover"
                    />
                  ) : (
                    <BookslotImage src={src} alt="" fit="cover" className="object-cover" sizes="100vw" />
                  )}
                </div>
              ) : null}
              <div
                className={`salon-hero-sharp${
                  layers.sharpFit === "cover"
                    ? ` ${heroCoverClass(layout.focusX, layout.focusY, layout.scale)}`
                    : ""
                }`}
                data-fit={layers.sharpFit}
              >
                {heroLead && i === 0 && isHeroVideo(src) ? (
                  <HeroLeadPlayback
                    active={i === current}
                    onMediaSize={(size) => {
                      naturalSizeRef.current[i] = size;
                    }}
                    onEnded={() => {
                      if (i === current) go(1);
                    }}
                  >
                    {heroLead}
                  </HeroLeadPlayback>
                ) : (
                  <HeroSlide
                    src={src}
                    active={i === current}
                    priority={i === 0}
                    loop={count < 2}
                    fit={layers.sharpFit}
                    onMediaSize={(size) => {
                      naturalSizeRef.current[i] = size;
                    }}
                    onEnded={() => {
                      if (i === current) go(1);
                    }}
                  />
                )}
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

      <div ref={copyRef} className="salon-hero-copy" suppressHydrationWarning>
        <div
          ref={stackRef}
          className={`salon-hero-copy-stack${canEditLayout ? " salon-hero-copy-stack--editable" : ""} ${stackClass}`}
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
            className="btn-primary btn-primary--lux btn-primary--invite invite-delay-015"
            disabled={!bookingFlowEnabled}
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
