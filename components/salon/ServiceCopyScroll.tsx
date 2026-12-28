"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { copyScrollOverflowState } from "@/lib/bookslot/copyScrollOverflow";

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
  const ref = useRef<HTMLSpanElement>(null);
  const playedRef = useRef(false);
  const [overflow, setOverflow] = useState(false);
  const [hint, setHint] = useState(false);
  const [atEnd, setAtEnd] = useState(true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || empty) return;
    const track = el.querySelector(".salon-service-copy-scroll-track");

    const sync = () => {
      const state = copyScrollOverflowState(el.scrollTop, el.clientHeight, el.scrollHeight);
      setOverflow(state.overflow);
      setAtEnd(state.atEnd);
      if (state.overflow && !state.atEnd && !playedRef.current) {
        playedRef.current = true;
        setHint(true);
      }
    };

    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    if (track instanceof HTMLElement) ro.observe(track);
    return () => ro.disconnect();
  }, [empty, children]);

  if (empty) {
    return (
      <span
        className={`salon-service-copy-scroll-frame salon-service-split-copy-scroll--empty ${className ?? ""}`}
        aria-hidden
      />
    );
  }

  const showCue = overflow && !atEnd;

  return (
    <span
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
      <span
        ref={ref}
        className="salon-service-split-copy-scroll"
        tabIndex={overflow ? 0 : undefined}
        aria-label={overflow ? moreLabel : undefined}
        onScroll={(event) => {
          const el = event.currentTarget;
          const state = copyScrollOverflowState(el.scrollTop, el.clientHeight, el.scrollHeight);
          setHint(false);
          setOverflow(state.overflow);
          setAtEnd(state.atEnd);
        }}
      >
        <span className="salon-service-copy-scroll-track" onAnimationEnd={() => setHint(false)}>
          {children}
        </span>
      </span>
      <span className="salon-service-copy-scroll-veil" aria-hidden>
        <span className="salon-service-copy-scroll-glyph">
          <ChevronDown size={16} strokeWidth={2} />
        </span>
      </span>
    </span>
  );
}
