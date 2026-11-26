"use client";

import { ChevronLeft, ChevronRight, GripVertical, Star, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { BookslotImage } from "@/components/public/BookslotImage";
import { isHeroVideo, resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { arrayMove } from "@/lib/bookslot/serviceResultPhotos";

export type SortableMediaItem = {
  id: string;
  src: string;
  video?: boolean;
};

export type SortableMediaLabels = {
  title: string;
  hint: string;
  choose: string;
  cover: string;
  makeCover: string;
  remove: string;
  moveEarlier: string;
  moveLater: string;
};

const actionBtn =
  "grid size-10 shrink-0 place-items-center rounded-xl text-foreground transition-colors hover:bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:pointer-events-none disabled:opacity-30";

export function SortableMediaEditor({
  items,
  onChange,
  onAddFiles,
  pending,
  labels,
  accept = "image/jpeg,image/png,image/webp,image/gif",
  aspect = "square",
  uploadPosition = "top",
}: {
  items: SortableMediaItem[];
  onChange: (next: SortableMediaItem[]) => void;
  onAddFiles: (files: File[]) => void;
  pending?: boolean;
  labels: SortableMediaLabels;
  accept?: string;
  aspect?: "square" | "wide";
  uploadPosition?: "top" | "bottom";
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const originRef = useRef<{ id: string; x: number; y: number; armed: boolean; pointerId: number } | null>(
    null,
  );
  const itemsRef = useRef(items);
  itemsRef.current = items;

  function moveById(fromId: string, toId: string) {
    if (fromId === toId) return;
    const current = itemsRef.current;
    const from = current.findIndex((item) => item.id === fromId);
    const to = current.findIndex((item) => item.id === toId);
    if (from < 0 || to < 0) return;
    onChange(arrayMove(current, from, to));
  }

  function shift(id: string, delta: number) {
    const current = itemsRef.current;
    const from = current.findIndex((item) => item.id === id);
    if (from < 0) return;
    onChange(arrayMove(current, from, from + delta));
  }

  function makeCover(id: string) {
    const current = itemsRef.current;
    const from = current.findIndex((item) => item.id === id);
    if (from <= 0) return;
    onChange(arrayMove(current, from, 0));
  }

  function removeItem(id: string) {
    onChange(itemsRef.current.filter((media) => media.id !== id));
  }

  function onDragPointerDown(event: React.PointerEvent<HTMLElement>, id: string) {
    if (pending) return;
    if (event.button !== 0) return;
    originRef.current = { id, x: event.clientX, y: event.clientY, armed: false, pointerId: event.pointerId };

    const onMove = (moveEvent: PointerEvent) => {
      const origin = originRef.current;
      if (!origin || moveEvent.pointerId !== origin.pointerId) return;
      const dx = moveEvent.clientX - origin.x;
      const dy = moveEvent.clientY - origin.y;
      if (!origin.armed) {
        if (dx * dx + dy * dy < 36) return;
        origin.armed = true;
        setDraggingId(origin.id);
      }
      moveEvent.preventDefault();
      const node = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
      const over = node?.closest("[data-sortable-media-id]") as HTMLElement | null;
      const overId = over?.dataset.sortableMediaId;
      if (overId) moveById(origin.id, overId);
    };

    const onUp = (upEvent: PointerEvent) => {
      if (!originRef.current || upEvent.pointerId !== originRef.current.pointerId) return;
      originRef.current = null;
      setDraggingId(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  const picker = (
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--surface-border)] px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-[var(--accent)]">
      <Upload className="size-4" strokeWidth={1.75} aria-hidden />
      {labels.choose}
      <input
        type="file"
        accept={accept}
        multiple
        disabled={pending}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (!files.length) return;
          onAddFiles(files);
        }}
      />
    </label>
  );

  const grid =
    items.length > 0 ? (
      <ul
        className={`grid gap-3 ${aspect === "wide" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`}
      >
        {items.map((item, index) => {
          const isCover = index === 0;
          const isDragging = draggingId === item.id;
          const video = item.video ?? isHeroVideo(item.src);
          return (
            <li
              key={item.id}
              data-sortable-media-id={item.id}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  shift(item.id, -1);
                }
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  shift(item.id, 1);
                }
              }}
              tabIndex={0}
              className={`group overflow-hidden border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] outline-none ring-[var(--accent)] backdrop-blur-md transition-[transform,box-shadow,opacity] focus-visible:ring-2 ${
                aspect === "wide" ? "rounded-2xl" : "rounded-xl"
              } ${isDragging ? "z-10 scale-[1.02] opacity-90 shadow-lg" : ""}`}
              aria-label={`${index + 1}${isCover ? ` · ${labels.cover}` : ""}`}
            >
              <div
                className={`relative cursor-grab overflow-hidden active:cursor-grabbing ${
                  aspect === "wide" ? "aspect-[16/10]" : "aspect-square"
                }`}
                onPointerDown={(event) => onDragPointerDown(event, item.id)}
              >
                {video ? (
                  <video
                    src={resolveBookslotSrc(item.src)}
                    className="pointer-events-none absolute inset-0 size-full object-cover"
                    muted
                    playsInline
                  />
                ) : item.src.startsWith("blob:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.src} alt="" className="pointer-events-none size-full object-cover" draggable={false} />
                ) : (
                  <BookslotImage src={item.src} alt="" className="pointer-events-none" />
                )}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/40 to-transparent" />
                <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-[color-mix(in_srgb,var(--background)_88%,transparent)] px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md">
                  {isCover ? labels.cover : index + 1}
                </span>
              </div>

              <div
                data-media-controls
                className="flex items-center gap-0.5 border-t border-[var(--surface-border)] p-1"
                onPointerDown={(event) => event.stopPropagation()}
              >
                <span
                  className="grid size-10 shrink-0 cursor-grab place-items-center text-muted-foreground active:cursor-grabbing"
                  onPointerDown={(event) => onDragPointerDown(event, item.id)}
                  aria-hidden
                >
                  <GripVertical className="size-4" strokeWidth={1.8} />
                </span>
                <button
                  type="button"
                  className={`${actionBtn} ${isCover ? "text-[var(--accent)]" : ""}`}
                  aria-label={isCover ? labels.cover : labels.makeCover}
                  title={isCover ? labels.cover : labels.makeCover}
                  disabled={pending || isCover}
                  onClick={() => makeCover(item.id)}
                >
                  <Star className={`size-4 ${isCover ? "fill-current" : ""}`} strokeWidth={1.8} />
                </button>
                {items.length > 1 ? (
                  <div className="ml-auto flex rounded-xl bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)]">
                    <button
                      type="button"
                      className={actionBtn}
                      aria-label={labels.moveEarlier}
                      title={labels.moveEarlier}
                      disabled={pending || index === 0}
                      onClick={() => shift(item.id, -1)}
                    >
                      <ChevronLeft className="size-4" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      className={actionBtn}
                      aria-label={labels.moveLater}
                      title={labels.moveLater}
                      disabled={pending || index === items.length - 1}
                      onClick={() => shift(item.id, 1)}
                    >
                      <ChevronRight className="size-4" strokeWidth={1.8} />
                    </button>
                  </div>
                ) : (
                  <span className="ml-auto" />
                )}
                <button
                  type="button"
                  className={`${actionBtn} text-red-600 hover:bg-red-500/10`}
                  aria-label={labels.remove}
                  title={labels.remove}
                  disabled={pending}
                  onClick={() => removeItem(item.id)}
                >
                  <Trash2 className="size-4" strokeWidth={1.8} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    ) : null;

  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm">{labels.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{labels.hint}</p>
      </div>
      {uploadPosition === "top" ? picker : null}
      {grid}
      {uploadPosition === "bottom" ? picker : null}
    </div>
  );
}
