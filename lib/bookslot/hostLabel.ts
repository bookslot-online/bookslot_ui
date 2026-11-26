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

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "h",
  ґ: "g",
  д: "d",
  е: "e",
  є: "ye",
  ж: "zh",
  з: "z",
  и: "y",
  і: "i",
  ї: "yi",
  й: "i",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sh",
  ю: "yu",
  я: "ya",
  ь: "",
  ъ: "",
  э: "e",
  ы: "y",
};

function transliterateCyrillic(input: string): string {
  let out = "";
  for (const ch of input) {
    if (ch === "ї") {
      const atWordStart = out.length === 0 || /[^a-z0-9]$/i.test(out);
      out += atWordStart ? "yi" : "i";
      continue;
    }
    out += CYRILLIC_TO_LATIN[ch] ?? ch;
  }
  return out;
}

export function sanitizeHostLabel(raw: string): string {
  return transliterateCyrillic(raw.trim().toLowerCase())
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
