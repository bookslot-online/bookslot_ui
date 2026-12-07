"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function ChipScroll({
  as: Tag = "div",
  children,
  className,
  "aria-label": ariaLabel,
}: {
  as?: "div" | "nav";
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const playedRef = useRef(false);
  const [overflows, setOverflows] = useState(false);
  const [hint, setHint] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const track = el.querySelector(".chip-scroll-track");

    const sync = () => {
      const canScroll = el.scrollWidth > el.clientWidth + 8;
      setOverflows(canScroll);
      setAtEnd(!canScroll || el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
      if (canScroll && el.scrollLeft < 4 && !playedRef.current) {
        playedRef.current = true;
        setHint(true);
      }
    };

    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    if (track instanceof HTMLElement) ro.observe(track);
    return () => ro.disconnect();
  }, []);

  return (
    <Tag
      ref={(node) => {
        ref.current = node;
      }}
      aria-label={ariaLabel}
      className={[
        "chip-scroll",
        overflows ? "chip-scroll--overflow" : "",
        overflows && hint && !atEnd ? "chip-scroll--hint" : "",
        atEnd ? "chip-scroll--end" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      onScroll={(event) => {
        const el = event.currentTarget;
        setHint(false);
        setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
      }}
      onAnimationEnd={() => setHint(false)}
    >
      <div className="chip-scroll-track">{children}</div>
    </Tag>
  );
}
