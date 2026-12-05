"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Move } from "lucide-react";
import { BookslotImage } from "@/components/public/BookslotImage";
import { coverOverflow, pointerToHeroFocusPercent } from "@/lib/bookslot/heroSlideLayout";
import {
  serviceResultPhotoImageProps,
  type ServiceResultPhotoLayout,
} from "@/lib/bookslot/serviceResultPhotoLayout";

export function ServicePhotoFocalStage({
  src,
  layout,
  frame,
  onFocusChange,
  dragHint,
}: {
  src: string;
  layout: ServiceResultPhotoLayout;
  frame: { width: number; height: number };
  onFocusChange: (point: { x: number; y: number }) => void;
  dragHint: string;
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
  const [dragging, setDragging] = useState(false);
  const [moved, setMoved] = useState(false);
  const { style } = serviceResultPhotoImageProps({ ...layout, fit: "cover" });
  const isBlob = src.startsWith("blob:");

  function panStart(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const node = stageRef.current;
    if (!node) return;
    event.preventDefault();
    const box = node.getBoundingClientRect();
    const overflow = coverOverflow(box, { width: box.width * 1.4, height: box.height * 1.4 });
    dragRef.current = {
      focusX: layout.focusX,
      focusY: layout.focusY,
      clientX: event.clientX,
      clientY: event.clientY,
      extraW: Math.max(overflow.extraW, box.width * 0.45),
      extraH: Math.max(overflow.extraH, box.height * 0.45),
    };
    setDragging(true);
    node.setPointerCapture(event.pointerId);
  }

  function panMove(event: PointerEvent<HTMLDivElement>) {
    const start = dragRef.current;
    if (!start) return;
    event.preventDefault();
    setMoved(true);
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
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
  }

  const aspect = frame.width / frame.height;

  return (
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
      {isBlob ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="absolute inset-0 size-full object-cover"
          style={style}
          draggable={false}
        />
      ) : (
        <BookslotImage src={src} alt="" fit="cover" style={style} sizes="420px" />
      )}

      <span className="pointer-events-none absolute inset-2.5" aria-hidden>
        <span className="absolute left-0 top-0 h-6 w-6 rounded-tl-md border-l-2 border-t-2 border-white/90 drop-shadow" />
        <span className="absolute right-0 top-0 h-6 w-6 rounded-tr-md border-r-2 border-t-2 border-white/90 drop-shadow" />
        <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-md border-b-2 border-l-2 border-white/90 drop-shadow" />
        <span className="absolute bottom-0 right-0 h-6 w-6 rounded-br-md border-b-2 border-r-2 border-white/90 drop-shadow" />
      </span>

      {!moved ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/15">
          <span className="inline-flex max-w-[90%] items-center gap-2 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-md">
            <Move className="size-3.5 shrink-0" strokeWidth={2.2} aria-hidden />
            {dragHint}
          </span>
        </div>
      ) : null}
    </div>
  );
}