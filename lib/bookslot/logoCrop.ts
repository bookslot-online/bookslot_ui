export const BOOKSLOT_LOGO_EXPORT_PX = 512;
export const BOOKSLOT_LOGO_EXPORT_QUALITY = 0.92;

export type LogoCropRect = {
  imageWidth: number;
  imageHeight: number;
  x: number;
  y: number;
  size: number;
};

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function initialLogoCrop(imageWidth: number, imageHeight: number): LogoCropRect {
  const size = Math.min(imageWidth, imageHeight);
  return {
    imageWidth,
    imageHeight,
    x: (imageWidth - size) / 2,
    y: (imageHeight - size) / 2,
    size,
  };
}

export function logoCropScale(crop: LogoCropRect): number {
  const minSide = Math.min(crop.imageWidth, crop.imageHeight);
  if (crop.size <= 0) return 1;
  return minSide / crop.size;
}

export function maxLogoCropScale(imageWidth: number, imageHeight: number, minOutputPx: number): number {
  const minSide = Math.min(imageWidth, imageHeight);
  if (minOutputPx <= 0) return 1;
  return Math.max(1, minSide / minOutputPx);
}

export function clampLogoCrop(crop: LogoCropRect): LogoCropRect {
  const minSide = Math.min(crop.imageWidth, crop.imageHeight);
  const size = clampNumber(crop.size, Math.min(1, minSide), minSide);
  return {
    ...crop,
    size,
    x: clampNumber(crop.x, 0, Math.max(0, crop.imageWidth - size)),
    y: clampNumber(crop.y, 0, Math.max(0, crop.imageHeight - size)),
  };
}

export function setLogoCropScale(crop: LogoCropRect, scale: number, minOutputPx: number): LogoCropRect {
  const minSide = Math.min(crop.imageWidth, crop.imageHeight);
  const nextScale = clampNumber(scale, 1, maxLogoCropScale(crop.imageWidth, crop.imageHeight, minOutputPx));
  const size = minSide / nextScale;
  const cx = crop.x + crop.size / 2;
  const cy = crop.y + crop.size / 2;
  return clampLogoCrop({
    ...crop,
    size,
    x: cx - size / 2,
    y: cy - size / 2,
  });
}

/** Move the image under the window: positive dxImage shifts the photo right, revealing the left. */
export function panLogoCrop(crop: LogoCropRect, dxImage: number, dyImage: number): LogoCropRect {
  return clampLogoCrop({
    ...crop,
    x: crop.x - dxImage,
    y: crop.y - dyImage,
  });
}

export function cropImageToLogoFile(
  image: CanvasImageSource,
  crop: LogoCropRect,
  filename = "logo.jpg",
): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = BOOKSLOT_LOGO_EXPORT_PX;
  canvas.height = BOOKSLOT_LOGO_EXPORT_PX;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return Promise.reject(new Error("canvas"));
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.size,
    crop.size,
    0,
    0,
    BOOKSLOT_LOGO_EXPORT_PX,
    BOOKSLOT_LOGO_EXPORT_PX,
  );
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("blob"));
          return;
        }
        resolve(new File([blob], filename, { type: "image/jpeg" }));
      },
      "image/jpeg",
      BOOKSLOT_LOGO_EXPORT_QUALITY,
    );
  });
}
