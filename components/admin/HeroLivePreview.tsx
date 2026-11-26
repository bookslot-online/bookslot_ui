"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const STAGE_WIDTH = 1440;
const STAGE_HEIGHT = 736;

export function HeroLivePreview({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const update = () => {
      const width = node.getBoundingClientRect().width;
      if (width > 0) setScale(width / STAGE_WIDTH);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={frameRef}
      className="relative w-full overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[#14110f]"
      style={{
        aspectRatio: `${STAGE_WIDTH} / ${STAGE_HEIGHT}`,
        height: scale > 0 ? STAGE_HEIGHT * scale : undefined,
      }}
    >
      <div
        className="absolute left-0 top-0"
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${scale || 0.0001})`,
          transformOrigin: "0 0",
          ["--salon-gutter" as string]: "2rem",
          ["--salon-max" as string]: "70rem",
          ["--salon-max-wide" as string]: "70rem",
        }}
      >
        {children}
      </div>
    </div>
  );
}
