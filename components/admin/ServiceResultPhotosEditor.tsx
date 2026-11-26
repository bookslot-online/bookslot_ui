"use client";

import { SortableMediaEditor, type SortableMediaLabels } from "@/components/admin/SortableMediaEditor";
import type { ResultPhotoItem } from "@/lib/bookslot/serviceResultPhotos";

export function ServiceResultPhotosEditor({
  photos,
  onChange,
  onAddFiles,
  pending,
  labels,
}: {
  photos: ResultPhotoItem[];
  onChange: (next: ResultPhotoItem[]) => void;
  onAddFiles: (files: File[]) => void;
  pending?: boolean;
  labels: SortableMediaLabels;
}) {
  return (
    <SortableMediaEditor
      items={photos.map((photo) => ({
        id: photo.id,
        src: photo.kind === "saved" ? photo.path : photo.previewUrl,
      }))}
      onChange={(next) => {
        const byId = new Map(photos.map((photo) => [photo.id, photo]));
        onChange(next.flatMap((item) => {
          const photo = byId.get(item.id);
          return photo ? [photo] : [];
        }));
      }}
      onAddFiles={onAddFiles}
      pending={pending}
      labels={labels}
    />
  );
}
