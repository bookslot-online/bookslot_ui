"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { heroPreviewScale, heroPreviewStageStyle, heroPublicStagePx } from "@/lib/bookslot/heroPreviewFrame";
import { coverOverflow, pointerToHeroFocusPercent } from "@/lib/bookslot/heroSlideLayout";

const PAN_IGNORE = "button, a, .salon-hero-copy-stack, .salon-hero-nav, .salon-hero-dots";

export function HeroLivePreview({
  children,
  pan,
}: {
  children: ReactNode;
  pan?: {
    enabled: boolean;
    focusX: number;
    focusY: number;
    onChange: (point: { x: number; y: number }) => void;
  };
}) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const panRef = useRef(pan);
  panRef.current = pan;
  const dragRef = useRef<{
    focusX: number;
    focusY: number;
    clientX: number;
    clientY: number;
    extraW: number;
    extraH: number;
  } | null>(null);
  const [scale, setScale] = useState(0);
  const [stage, setStage] = useState({ width: 1440, height: 736 });
  const [dragging, setDragging] = useState(false);

  useLayoutEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const update = () => {
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const nextStage = heroPublicStagePx({
        width: window.innerWidth,
        height: window.innerHeight,
        rootFontPx: rem,
      });
      setStage(nextStage);
      setScale(heroPreviewScale(node.getBoundingClientRect().width, nextStage.width));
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

  function panStart(event: PointerEvent<HTMLDivElement>) {
    const current = panRef.current;
    const node = frameRef.current;
    if (!current?.enabled || !node) return;
    if (event.target instanceof Element && event.target.closest(PAN_IGNORE)) return;
    event.preventDefault();
    event.stopPropagation();
    const box = node.getBoundingClientRect();
    const overflow = coverOverflow(box, { width: box.width * 1.6, height: box.height * 1.6 });
    dragRef.current = {
      focusX: current.focusX,
      focusY: current.focusY,
      clientX: event.clientX,
      clientY: event.clientY,
      extraW: Math.max(overflow.extraW, box.width * 0.55),
      extraH: Math.max(overflow.extraH, box.height * 0.55),
    };
    setDragging(true);
    node.setPointerCapture(event.pointerId);
  }

  function panMove(event: PointerEvent<HTMLDivElement>) {
    const current = panRef.current;
    const start = dragRef.current;
    if (!current?.enabled || !start) return;
    event.preventDefault();
    event.stopPropagation();
    current.onChange(
      pointerToHeroFocusPercent({
        startFocusX: start.focusX,
        startFocusY: start.focusY,
        startClientX: start.clientX,
        startClientY: start.clientY,
        clientX: event.clientX,
        clientY: event.clientY,
        extraW: start.extraW,
        extraH: start.extraH,
      }),
    );
  }

  function panEnd(event: PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
  }

  return (
    <div
      ref={frameRef}
      className={`relative w-full overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[#14110f] ${
        pan?.enabled ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""
      }`}
      style={{
        aspectRatio: `${stage.width} / ${stage.height}`,
        touchAction: pan?.enabled ? "none" : undefined,
      }}
      onPointerDownCapture={panStart}
      onPointerMove={panMove}
      onPointerUp={panEnd}
      onPointerCancel={panEnd}
    >
      <div style={heroPreviewStageStyle(scale || 0.0001)}>{children}</div>
    </div>
  );
}
