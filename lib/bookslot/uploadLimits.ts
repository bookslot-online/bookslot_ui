export const BOOKSLOT_IMAGE_MAX_BYTES = 20 * 1024 * 1024;
export const BOOKSLOT_HERO_MEDIA_MAX_BYTES = 80 * 1024 * 1024;
export const BOOKSLOT_LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const BOOKSLOT_LOGO_SOURCE_MAX_BYTES = BOOKSLOT_IMAGE_MAX_BYTES;
export const BOOKSLOT_LOGO_MIN_PX = 128;
export const BOOKSLOT_LOGO_MAX_PX = 1024;

export function assertImageSize(file: File, tooLargeMessage: string): void {
  if (file.size > BOOKSLOT_IMAGE_MAX_BYTES) {
    throw new Error(tooLargeMessage);
  }
}

export function assertHeroMediaSize(file: File, tooLargeMessage: string): void {
  const limit = file.type.startsWith("video/") ? BOOKSLOT_HERO_MEDIA_MAX_BYTES : BOOKSLOT_IMAGE_MAX_BYTES;
  if (file.size > limit) {
    throw new Error(tooLargeMessage);
  }
}

export function isValidLogoSourceDimensions(width: number, height: number): boolean {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return false;
  return Math.min(width, height) >= BOOKSLOT_LOGO_MIN_PX;
}

export function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("invalid_image"));
    };
    image.src = url;
  });
}

export async function assertLogoSourceFile(
  file: File,
  messages: { tooLarge: string; wrongSize: string },
): Promise<void> {
  if (file.size > BOOKSLOT_LOGO_SOURCE_MAX_BYTES) {
    throw new Error(messages.tooLarge);
  }
  const { width, height } = await readImageDimensions(file);
  if (!isValidLogoSourceDimensions(width, height)) {
    throw new Error(messages.wrongSize);
  }
}

/** @deprecated Use assertLogoSourceFile — any aspect ratio is allowed, then cropped. */
export const assertLogoFile = assertLogoSourceFile;
