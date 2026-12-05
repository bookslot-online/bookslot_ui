"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Minus, Move, Plus } from "lucide-react";
import { ServiceResultPhotoFrame } from "@/components/media/ServiceResultPhotoFrame";
import {
  HERO_SCALE_DEFAULT,
  HERO_SCALE_MAX,
  focalPanOverflow,
  normalizeHeroScale,
  pointerToHeroFocusPercent,
} from "@/lib/bookslot/heroSlideLayout";
import { type ServiceResultPhotoLayout } from "@/lib/bookslot/serviceResultPhotoLayout";

export function ServicePhotoFocalStage({
  src,
  layout,
  frame,
  onFocusChange,
  onScaleChange,
  dragHint,
  zoomLabel,
}: {
  src: string;
  layout: ServiceResultPhotoLayout;
  frame: { width: number; height: number };
  onFocusChange: (point: { x: number; y: number }) => void;
  onScaleChange: (scale: number) => void;
  dragHint: string;
  zoomLabel: string;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    focusX: number;
    focusY: number;
    clientX: number;
    clientY: number;
    extraW: number;
    extraH: number;
  } | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<number | null>(null);
  const naturalRef = useRef<{ width: number; height: number } | null>(null);
  const scaleRef = useRef(normalizeHeroScale(layout.scale));
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const scale = normalizeHeroScale(layout.scale);
  scaleRef.current = scale;

  function reportNatural(size: { width: number; height: number }) {
    if (size.width > 0 && size.height > 0) naturalRef.current = size;
  }

  function pointerDistance(): number | null {
    const points = [...pointersRef.current.values()];
    if (points.length < 2) return null;
    const [a, b] = points;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function panOverflow() {
    const node = stageRef.current;
    if (!node) return { extraW: 0, extraH: 0 };
    const box = node.getBoundingClientRect();
    return focalPanOverflow(box, naturalRef.current, scale);
  }

  function applyScale(next: number) {
    onScaleChange(normalizeHeroScale(next));
    setTouched(true);
  }

  function stepZoom(factor: number) {
    applyScale(scale * factor);
  }

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.94 : 1.06;
      applyScale(scaleRef.current * factor);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [src]);

  function panStart(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const node = stageRef.current;
    if (!node) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    pinchRef.current = pointerDistance();

    if (pointersRef.current.size === 1) {
      const { extraW, extraH } = panOverflow();
      dragRef.current = {
        focusX: layout.focusX,
        focusY: layout.focusY,
        clientX: event.clientX,
        clientY: event.clientY,
        extraW,
        extraH,
      };
      setDragging(true);
    } else {
      dragRef.current = null;
    }
    setTouched(true);
  }

  function panMove(event: PointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(event.pointerId)) return;
    if (event.pointerType === "mouse" && event.buttons === 0) {
      panEnd(event);
      return;
    }
    event.preventDefault();
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    const pinch = pointerDistance();
    if (pinch != null && pinchRef.current != null && pinchRef.current > 0 && pointersRef.current.size >= 2) {
      const factor = pinch / pinchRef.current;
      pinchRef.current = pinch;
      applyScale(scale * factor);
      return;
    }

    const start = dragRef.current;
    if (!start || pointersRef.current.size > 1) return;
    onFocusChange(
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
    pointersRef.current.delete(event.pointerId);
    pinchRef.current = pointerDistance();
    if (pointersRef.current.size === 0) {
      dragRef.current = null;
      setDragging(false);
    }
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
  }

  const aspect = frame.width / frame.height;

  return (
    <div className="space-y-3">
      <div
        ref={stageRef}
        className={`service-photo-crop-stage relative overflow-hidden rounded-[1.15rem] bg-[#161210] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{
          ["--crop-aspect" as string]: String(aspect),
          aspectRatio: `${frame.width} / ${frame.height}`,
          touchAction: "none",
        }}
        onPointerDown={panStart}
        onPointerMove={panMove}
        onPointerUp={panEnd}
        onPointerCancel={panEnd}
      >
        <ServiceResultPhotoFrame src={src} layout={layout} alt="" sizes="420px" onLoad={reportNatural} />

        <span className="pointer-events-none absolute inset-2.5" aria-hidden>
          <span className="absolute left-0 top-0 h-6 w-6 rounded-tl-md border-l-2 border-t-2 border-white/90 drop-shadow" />
          <span className="absolute right-0 top-0 h-6 w-6 rounded-tr-md border-r-2 border-t-2 border-white/90 drop-shadow" />
          <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-md border-b-2 border-l-2 border-white/90 drop-shadow" />
          <span className="absolute bottom-0 right-0 h-6 w-6 rounded-br-md border-b-2 border-r-2 border-white/90 drop-shadow" />
        </span>

        {!touched ? (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/15">
            <span className="inline-flex max-w-[90%] items-center gap-2 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-md">
              <Move className="size-3.5 shrink-0" strokeWidth={2.2} aria-hidden />
              {dragHint}
            </span>
          </div>
        ) : null}
      </div>

      <div className="logo-crop-zoom px-0.5">
        <button
          type="button"
          className="logo-crop-icon-btn focus-ring"
          disabled={scale <= HERO_SCALE_DEFAULT + 0.01}
          aria-label={zoomLabel}
          onClick={() => stepZoom(0.92)}
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <input
          type="range"
          className="logo-crop-range"
          min={HERO_SCALE_DEFAULT}
          max={HERO_SCALE_MAX}
          step={0.01}
          value={scale}
          aria-label={zoomLabel}
          aria-valuemin={HERO_SCALE_DEFAULT}
          aria-valuemax={HERO_SCALE_MAX}
          aria-valuenow={scale}
          onChange={(event) => applyScale(Number(event.target.value))}
        />
        <button
          type="button"
          className="logo-crop-icon-btn focus-ring"
          disabled={scale >= HERO_SCALE_MAX - 0.01}
          aria-label={zoomLabel}
          onClick={() => stepZoom(1.08)}
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}