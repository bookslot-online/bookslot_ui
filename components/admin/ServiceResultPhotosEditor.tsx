"use client";

import { useMemo, useState } from "react";
import { SortableMediaEditor, type SortableMediaLabels } from "@/components/admin/SortableMediaEditor";
import { ServicePhotoCropDialog, type ServicePhotoCropCopy } from "@/components/admin/ServicePhotoCropDialog";
import type { ServiceCatalogDetailSize } from "@/lib/bookslot/serviceCatalogLayout";
import {
  defaultServiceResultPhotoLayout,
  remapResultPhotoLayoutsByPhotoId,
  sanitizeServiceResultPhotoLayout,
  type ServiceResultPhotoLayout,
} from "@/lib/bookslot/serviceResultPhotoLayout";
import { isHeroVideo } from "@/lib/bookslot/assetUrl";
import type { ResultPhotoItem } from "@/lib/bookslot/serviceResultPhotos";
import { isUploadVideoFile } from "@/lib/bookslot/uploadLimits";

export function ServiceResultPhotosEditor({
  photos,
  layouts,
  onChange,
  onLayoutsChange,
  onAddFiles,
  validateFile,
  onValidateError,
  pending,
  labels,
  cropCopy,
  detailSize,
  onCropPersist,
  accept = "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime",
}: {
  photos: ResultPhotoItem[];
  layouts: ServiceResultPhotoLayout[];
  onChange: (next: ResultPhotoItem[]) => void;
  onLayoutsChange: (next: ServiceResultPhotoLayout[]) => void;
  onAddFiles: (files: File[]) => void;
  validateFile?: (file: File) => void;
  onValidateError?: (message: string) => void;
  pending?: boolean;
  labels: SortableMediaLabels;
  cropCopy: ServicePhotoCropCopy;
  detailSize: ServiceCatalogDetailSize;
  onCropPersist?: (layouts: ServiceResultPhotoLayout[]) => void | Promise<void>;
  accept?: string;
}) {
  const [cropPhotoId, setCropPhotoId] = useState<string | null>(null);
  const layoutById = useMemo(() => {
    const map = new Map<string, ServiceResultPhotoLayout>();
    photos.forEach((photo, index) => {
      map.set(photo.id, sanitizeServiceResultPhotoLayout(layouts[index]));
    });
    return map;
  }, [photos, layouts]);
  const cropPhoto = photos.find((photo) => photo.id === cropPhotoId);
  const cropSrc =
    cropPhoto?.kind === "saved" ? cropPhoto.path : cropPhoto?.kind === "queued" ? cropPhoto.previewUrl : null;

  function syncLayoutsAfterPhotoChange(nextPhotos: ResultPhotoItem[]) {
    onLayoutsChange(remapResultPhotoLayoutsByPhotoId(photos, layouts, nextPhotos));
  }

  return (
    <>
      <SortableMediaEditor
        items={photos.map((photo) => ({
          id: photo.id,
          src: photo.kind === "saved" ? photo.path : photo.previewUrl,
          video:
            photo.kind === "saved" ? isHeroVideo(photo.path) : isUploadVideoFile(photo.file),
        }))}
        onChange={(next) => {
          const byId = new Map(photos.map((photo) => [photo.id, photo]));
          const reordered = next.flatMap((item) => {
            const photo = byId.get(item.id);
            return photo ? [photo] : [];
          });
          syncLayoutsAfterPhotoChange(reordered);
          onChange(reordered);
        }}
        validateFile={validateFile}
        onValidateError={onValidateError}
        onAddFiles={(files) => {
          onLayoutsChange([
            ...layouts,
            ...files.map(() => defaultServiceResultPhotoLayout()),
          ]);
          onAddFiles(files);
        }}
        pending={pending}
        labels={labels}
        accept={accept}
        getLayout={(id) => layoutById.get(id)}
        onEditCrop={setCropPhotoId}
      />

      <ServicePhotoCropDialog
        open={Boolean(cropPhotoId && cropSrc)}
        src={cropSrc}
        layout={
          cropPhotoId ? layoutById.get(cropPhotoId) ?? defaultServiceResultPhotoLayout() : defaultServiceResultPhotoLayout()
        }
        detailSize={detailSize}
        copy={cropCopy}
        onCancel={() => setCropPhotoId(null)}
        onApply={(layout) => {
          if (!cropPhotoId) return;
          const index = photos.findIndex((photo) => photo.id === cropPhotoId);
          if (index < 0) return;
          const next = layouts.slice();
          while (next.length < photos.length) next.push(defaultServiceResultPhotoLayout());
          next[index] = layout;
          onLayoutsChange(next);
          setCropPhotoId(null);
          void onCropPersist?.(next);
        }}
      />
    </>
  );
}