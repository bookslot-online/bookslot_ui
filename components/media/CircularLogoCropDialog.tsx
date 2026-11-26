"use client";

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { RotateCcw } from "lucide-react";
import {
  cropImageToLogoFile,
  initialLogoCrop,
  logoCropScale,
  maxLogoCropScale,
  panLogoCrop,
  setLogoCropScale,
  type LogoCropRect,
} from "@/lib/bookslot/logoCrop";
import { BOOKSLOT_LOGO_MIN_PX } from "@/lib/bookslot/uploadLimits";
import { useTheme } from "@/lib/theme/AppThemeProvider";

export type LogoCropCopy = {
  title: string;
  hint: string;
  apply: string;
  cancel: string;
  zoom: string;
  preview: string;
  replace: string;
};

export function CircularLogoCropDialog({
  file,
  copy,
  accent,
  previewName,
  previewLetter,
  busy,
  onCancel,
  onApply,
  onReplaceFile,
}: {
  file: File | null;
  copy: LogoCropCopy;
  accent: string;
  previewName: string;
  previewLetter: string;
  busy?: boolean;
  onCancel: () => void;
  onApply: (file: File) => void;
  onReplaceFile?: (file: File) => void;
}) {
  const { resolvedTheme } = useTheme();
  const titleId = useId();
  const hintId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<number | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState<LogoCropRect | null>(null);
  const [stageSize, setStageSize] = useState(280);
  const [applying, setApplying] = useState(false);
  const open = Boolean(file);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!file) {
      setObjectUrl(null);
      setCrop(null);
      imageRef.current = null;
      return;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !open) return;
    const sync = () => setStageSize(stage.clientWidth || 280);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [open, objectUrl]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !open) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setCrop((current) => {
        if (!current) return current;
        const factor = event.deltaY > 0 ? 0.94 : 1.06;
        return setLogoCropScale(current, logoCropScale(current) * factor, BOOKSLOT_LOGO_MIN_PX);
      });
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [open, objectUrl]);

  function onImageLoad(image: HTMLImageElement) {
    imageRef.current = image;
    setCrop(initialLogoCrop(image.naturalWidth, image.naturalHeight));
  }

  function pointerDistance(): number | null {
    const points = [...pointersRef.current.values()];
    if (points.length < 2) return null;
    const [a, b] = points;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    pinchRef.current = pointerDistance();
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const previous = pointersRef.current.get(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (!previous || !crop) return;

    const pinch = pointerDistance();
    if (pinch != null && pinchRef.current != null && pinchRef.current > 0) {
      const factor = pinch / pinchRef.current;
      pinchRef.current = pinch;
      setCrop((current) =>
        current ? setLogoCropScale(current, logoCropScale(current) * factor, BOOKSLOT_LOGO_MIN_PX) : current,
      );
      return;
    }

    if (pointersRef.current.size > 1) return;
    const ratio = crop.size / stageSize;
    setCrop((current) =>
      current ? panLogoCrop(current, (event.clientX - previous.x) * ratio, (event.clientY - previous.y) * ratio) : current,
    );
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);
    pinchRef.current = pointerDistance();
  }

  async function applyCrop() {
    if (!crop || !imageRef.current || applying || busy) return;
    setApplying(true);
    try {
      const next = await cropImageToLogoFile(imageRef.current, crop);
      onApply(next);
    } finally {
      setApplying(false);
    }
  }

  const scale = crop ? logoCropScale(crop) : 1;
  const maxScale = crop ? maxLogoCropScale(crop.imageWidth, crop.imageHeight, BOOKSLOT_LOGO_MIN_PX) : 1;
  const displayScale = crop ? stageSize / crop.size : 1;
  const imageLeft = crop ? -crop.x * displayScale : 0;
  const imageTop = crop ? -crop.y * displayScale : 0;
  const imageWidth = crop ? crop.imageWidth * displayScale : 0;
  const imageHeight = crop ? crop.imageHeight * displayScale : 0;
  const name = previewName.trim() || "Studio";
  const blocked = applying || Boolean(busy);

  return (
    <dialog
      ref={dialogRef}
      className={`app-confirm-dialog${resolvedTheme ? ` ${resolvedTheme}` : ""}`}
      aria-labelledby={titleId}
      aria-describedby={hintId}
      onCancel={(event) => {
        event.preventDefault();
        if (!blocked) onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !blocked) onCancel();
      }}
    >
      {file && objectUrl ? (
        <div className="app-confirm-dialog-panel logo-crop-dialog-panel space-y-4 text-left">
          <div>
            <h2 id={titleId} className="text-lg font-semibold tracking-tight">
              {copy.title}
            </h2>
            <p id={hintId} className="mt-1 text-sm text-muted-foreground">
              {copy.hint}
            </p>
          </div>

          <div
            className="glass-panel rounded-2xl px-3 py-2.5"
            aria-label={copy.preview}
          >
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {copy.preview}
            </p>
            <div className="flex items-center gap-2.5">
              <span
                className="relative size-9 overflow-hidden rounded-full"
                style={{
                  boxShadow: `0 0 0 1px color-mix(in srgb, ${accent} 40%, transparent), 0 4px 14px color-mix(in srgb, ${accent} 22%, transparent)`,
                }}
              >
                {crop ? (
                  <span
                    className="absolute left-0 top-0 block"
                    style={{
                      width: imageWidth * (36 / stageSize),
                      height: imageHeight * (36 / stageSize),
                      transform: `translate(${imageLeft * (36 / stageSize)}px, ${imageTop * (36 / stageSize)}px)`,
                      backgroundImage: `url(${objectUrl})`,
                      backgroundSize: "100% 100%",
                    }}
                  />
                ) : (
                  <span
                    className="flex size-9 items-center justify-center text-sm font-semibold"
                    style={{ background: accent, color: "var(--accent-foreground, #fffdf9)" }}
                  >
                    {previewLetter}
                  </span>
                )}
              </span>
              <span className="truncate text-sm font-semibold tracking-tight">{name}</span>
            </div>
          </div>

          <div
            ref={stageRef}
            className="logo-crop-stage relative aspect-square w-full cursor-grab overflow-hidden rounded-[1.35rem] bg-[#161210] active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={objectUrl}
              alt=""
              draggable={false}
              onLoad={(event) => onImageLoad(event.currentTarget)}
              className="absolute max-w-none select-none"
              style={{
                width: imageWidth,
                height: imageHeight,
                left: imageLeft,
                top: imageTop,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle closest-side at center, transparent 49.6%, color-mix(in srgb, #0c0908 62%, transparent) 50.4%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                boxShadow: `inset 0 0 0 2px color-mix(in srgb, ${accent} 88%, white), inset 0 0 28px color-mix(in srgb, ${accent} 18%, transparent)`,
              }}
            />
          </div>

          <label className="block text-sm font-medium">
            {copy.zoom}
            <input
              type="range"
              className="logo-crop-range mt-2"
              min={1}
              max={maxScale}
              step={0.01}
              value={scale}
              disabled={!crop || blocked}
              onChange={(event) => {
                const next = Number(event.target.value);
                setCrop((current) => (current ? setLogoCropScale(current, next, BOOKSLOT_LOGO_MIN_PX) : current));
              }}
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button type="button" className="btn-secondary focus-ring text-sm" disabled={blocked} onClick={onCancel}>
                {copy.cancel}
              </button>
              {onReplaceFile ? (
                <label className="btn-secondary focus-ring cursor-pointer text-sm">
                  {copy.replace}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    disabled={blocked}
                    onChange={(event) => {
                      const next = event.target.files?.[0];
                      event.target.value = "";
                      if (next) onReplaceFile(next);
                    }}
                  />
                </label>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn-secondary focus-ring"
                disabled={!crop || blocked}
                aria-label={copy.zoom}
                onClick={() => setCrop((current) => (current ? initialLogoCrop(current.imageWidth, current.imageHeight) : current))}
              >
                <RotateCcw className="size-4" aria-hidden />
              </button>
              <button type="button" className="btn-primary focus-ring text-sm" disabled={!crop || blocked} onClick={() => void applyCrop()}>
                {copy.apply}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
