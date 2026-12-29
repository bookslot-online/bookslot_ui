"use client";

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ImagePlus, Minus, Plus, RotateCcw, X } from "lucide-react";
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
import { useDialogThemeClass } from "@/lib/theme/AppThemeProvider";

export type LogoCropCopy = {
  title: string;
  hint: string;
  apply: string;
  cancel: string;
  zoom: string;
  preview: string;
  replace: string;
  reset: string;
  dragHint: string;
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
  const dialogTheme = useDialogThemeClass();
  const titleId = useId();
  const hintId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<number | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState<LogoCropRect | null>(null);
  const [stageSize, setStageSize] = useState(240);
  const [applying, setApplying] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [stageTouched, setStageTouched] = useState(false);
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
      setStageTouched(false);
      setDragging(false);
      pointersRef.current.clear();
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
    const sync = () => setStageSize(stage.clientWidth || 240);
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
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    pinchRef.current = pointerDistance();
    setDragging(true);
    setStageTouched(true);
  }

  function stepZoom(factor: number) {
    setCrop((current) =>
      current ? setLogoCropScale(current, logoCropScale(current) * factor, BOOKSLOT_LOGO_MIN_PX) : current,
    );
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(event.pointerId)) return;
    if (event.pointerType === "mouse" && event.buttons === 0) {
      endPointer(event);
      return;
    }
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

  function endPointer(event: ReactPointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);
    pinchRef.current = pointerDistance();
    if (pointersRef.current.size === 0) setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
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
      className={`app-confirm-dialog${dialogTheme ? ` ${dialogTheme}` : ""}`}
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
        <div className="app-confirm-dialog-panel logo-crop-dialog-panel">
          <header className="logo-crop-header">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="logo-crop-title">
                {copy.title}
              </h2>
              <p id={hintId} className="logo-crop-hint">
                {copy.hint}
              </p>
            </div>
            <button
              type="button"
              className="logo-crop-icon-btn focus-ring"
              disabled={blocked}
              aria-label={copy.cancel}
              onClick={onCancel}
            >
              <X className="size-4" aria-hidden />
            </button>
          </header>

          <div
            ref={stageRef}
            className={`logo-crop-stage ${dragging ? "is-dragging" : ""}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            aria-label={copy.dragHint}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={objectUrl}
              alt=""
              draggable={false}
              onLoad={(event) => onImageLoad(event.currentTarget)}
              className="sr-only"
            />
            <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
              <image
                href={objectUrl}
                x={imageLeft}
                y={imageTop}
                width={imageWidth}
                height={imageHeight}
                preserveAspectRatio="none"
              />
            </svg>
            <div className="logo-crop-ring pointer-events-none absolute inset-0 rounded-full" />
            {!stageTouched ? (
              <p className="logo-crop-stage-hint">{copy.dragHint}</p>
            ) : null}
          </div>

          <div className="logo-crop-zoom">
            <button
              type="button"
              className="logo-crop-icon-btn focus-ring"
              disabled={!crop || blocked || scale <= 1.01}
              aria-label={copy.zoom}
              onClick={() => stepZoom(0.92)}
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <input
              type="range"
              className="logo-crop-range"
              min={1}
              max={maxScale}
              step={0.01}
              value={scale}
              disabled={!crop || blocked}
              aria-label={copy.zoom}
              aria-valuemin={1}
              aria-valuemax={maxScale}
              aria-valuenow={scale}
              onChange={(event) => {
                const next = Number(event.target.value);
                setCrop((current) => (current ? setLogoCropScale(current, next, BOOKSLOT_LOGO_MIN_PX) : current));
              }}
            />
            <button
              type="button"
              className="logo-crop-icon-btn focus-ring"
              disabled={!crop || blocked || scale >= maxScale - 0.01}
              aria-label={copy.zoom}
              onClick={() => stepZoom(1.08)}
            >
              <Plus className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              className="logo-crop-icon-btn focus-ring"
              disabled={!crop || blocked}
              title={copy.reset}
              aria-label={copy.reset}
              onClick={() => {
                setStageTouched(false);
                setCrop((current) => (current ? initialLogoCrop(current.imageWidth, current.imageHeight) : current));
              }}
            >
              <RotateCcw className="size-3.5" aria-hidden />
            </button>
          </div>

          <div className="logo-crop-actions">
            <button
              type="button"
              className="btn-primary focus-ring logo-crop-apply"
              disabled={!crop || blocked}
              onClick={() => void applyCrop()}
            >
              {copy.apply}
            </button>
            {onReplaceFile ? (
              <label className="logo-crop-replace">
                <ImagePlus className="size-3.5" aria-hidden />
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
          <p className="sr-only">
            {copy.preview}: {name}
            {previewLetter}
          </p>
        </div>
      ) : null}
    </dialog>
  );
}
