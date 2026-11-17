export const HOST_LABEL_RESERVED = new Set([
  "www",
  "api",
  "admin",
  "app",
  "mail",
  "static",
  "assets",
  "auth",
  "onboarding",
  "localhost",
  "bookslot",
]);

const HOST_LABEL = /^[a-z0-9]([a-z0-9-]*[a-z0-9])$/;
const MIN_LEN = 3;
const MAX_LEN = 32;

export function sanitizeHostLabel(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidHostLabel(label: string): boolean {
  const len = label.length;
  if (len < MIN_LEN || len > MAX_LEN) return false;
  if (!HOST_LABEL.test(label)) return false;
  return !HOST_LABEL_RESERVED.has(label);
}

export function previewHostUrls(label: string): { production: string; local: string } {
  return {
    production: `${label}.bookslot.online`,
    local: `${label}.localhost:3000`,
  };
}
