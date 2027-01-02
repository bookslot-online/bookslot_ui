"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import {
  copyScrollCanConsumeWheel,
  copyScrollOverflowState,
  wheelDeltaYPx,
} from "@/lib/bookslot/copyScrollOverflow";

const HINT_VIEW_THRESHOLD = 0.4;
const HINT_VIEW_BOTTOM_INSET = "-12%";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function syncCopyOverflow(el: HTMLElement) {
  return copyScrollOverflowState(el.scrollTop, el.clientHeight, el.scrollHeight);
}

function forwardPageScrollWhenCopyCannotConsume(event: WheelEvent, el: HTMLElement) {
  if (event.ctrlKey || event.deltaY === 0) return;
  if (copyScrollCanConsumeWheel(el.scrollTop, el.clientHeight, el.scrollHeight, event.deltaY)) {
    return;
  }
  event.preventDefault();
  window.scrollBy({
    top: wheelDeltaYPx(event.deltaY, event.deltaMode, window.innerHeight),
    left: 0,
    behavior: "instant",
  });
}

export function ServiceCopyScroll({
  children,
  className,
  empty,
  moreLabel,
}: {
  children?: ReactNode;
  className?: string;
  empty?: boolean;
  moreLabel: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const playedRef = useRef(false);
  const inViewRef = useRef(false);
  const [overflow, setOverflow] = useState(false);
  const [hint, setHint] = useState(false);
  const [atEnd, setAtEnd] = useState(true);

  useLayoutEffect(() => {
    const el = scrollerRef.current;
    const frame = frameRef.current;
    if (!el || !frame || empty) return;

    const applyState = () => {
      const state = syncCopyOverflow(el);
      setOverflow(state.overflow);
      setAtEnd(state.atEnd);
      return state;
    };

    const tryPlayHint = () => {
      if (playedRef.current || !inViewRef.current) return;
      const state = syncCopyOverflow(el);
      if (!state.overflow || state.atEnd || prefersReducedMotion()) return;
      playedRef.current = true;
      setHint(true);
    };

    applyState();
    tryPlayHint();

    const track = el.querySelector(".salon-service-copy-scroll-track");
    const ro = new ResizeObserver(() => {
      applyState();
      tryPlayHint();
    });
    ro.observe(el);
    if (track instanceof HTMLElement) ro.observe(track);

    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries.some((entry) => entry.isIntersecting);
        if (!inViewRef.current) return;
        applyState();
        tryPlayHint();
      },
      { threshold: HINT_VIEW_THRESHOLD, rootMargin: `0px 0px ${HINT_VIEW_BOTTOM_INSET} 0px` },
    );
    io.observe(frame);

    const onWheel = (event: WheelEvent) => forwardPageScrollWhenCopyCannotConsume(event, el);
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      el.removeEventListener("wheel", onWheel);
      ro.disconnect();
      io.disconnect();
    };
  }, [empty, children]);

  if (empty) {
    return (
      <div
        className={`salon-service-copy-scroll-frame salon-service-split-copy-scroll--empty ${className ?? ""}`}
        aria-hidden
      />
    );
  }

  const showCue = overflow && !atEnd;

  const scrollCopyToEnd = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setHint(false);
    el.scrollTo({
      top: el.scrollHeight - el.clientHeight,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <div
      ref={frameRef}
      className={[
        "salon-service-copy-scroll-frame",
        overflow ? "salon-service-copy-scroll-frame--overflow" : "",
        atEnd ? "salon-service-copy-scroll-frame--end" : "",
        hint && showCue ? "salon-service-copy-scroll-frame--hint" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        ref={scrollerRef}
        className="salon-service-split-copy-scroll"
        tabIndex={overflow ? 0 : undefined}
        aria-label={overflow ? moreLabel : undefined}
        onScroll={(event) => {
          const el = event.currentTarget;
          const state = syncCopyOverflow(el);
          setHint(false);
          setOverflow(state.overflow);
          setAtEnd(state.atEnd);
        }}
      >
        <div className="salon-service-copy-scroll-track" onAnimationEnd={() => setHint(false)}>
          {children}
        </div>
      </div>
      <div className="salon-service-copy-scroll-veil" aria-hidden={!showCue}>
        <span className="salon-service-copy-scroll-bob">
          <button
            type="button"
            className="salon-service-copy-scroll-more"
            aria-label={moreLabel}
            tabIndex={showCue ? 0 : -1}
            disabled={!showCue}
            onClick={scrollCopyToEnd}
          >
            <ChevronDown size={16} strokeWidth={2.25} aria-hidden />
          </button>
        </span>
      </div>
    </div>
  );
}
