import DOMPurify from "isomorphic-dompurify";

const ALLOWED = new Set(["p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "h2", "h3", "a"]);
const ALLOWED_TAGS = [...ALLOWED];
const VOID = new Set(["br"]);
const AS_P = new Set(["div", "section", "article"]);
const AS_H3 = new Set(["h1", "h4", "h5", "h6"]);

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, "&quot;");
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function canonicalTag(raw: string): string | null {
  const tag = raw.toLowerCase();
  if (ALLOWED.has(tag)) return tag;
  if (AS_P.has(tag)) return "p";
  if (AS_H3.has(tag)) return "h3";
  return null;
}

function safeHref(raw: string): string | null {
  const href = decodeBasicEntities(raw).trim();
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  return null;
}

function stripTags(html: string): string {
  return decodeBasicEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

export function isProbablyHtml(value: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

export function plainToHtml(text: string): string {
  const trimmed = text.replace(/\r\n/g, "\n").trim();
  if (!trimmed) return "";
  const out: string[] = [];
  let paragraph: string[] = [];
  let bullets: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    out.push(`<p>${paragraph.map((line) => escapeText(line)).join("<br>")}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (!bullets.length) return;
    out.push(`<ul>${bullets.map((item) => `<li>${escapeText(item)}</li>`).join("")}</ul>`);
    bullets = [];
  };

  for (const line of trimmed.split("\n")) {
    const bullet = line.match(/^\s*[•\-\*]\s+(.*)$/);
    if (bullet) {
      flushParagraph();
      bullets.push(bullet[1]);
      continue;
    }
    if (!line.trim()) {
      flushList();
      flushParagraph();
      continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushList();
  flushParagraph();
  return out.join("");
}

export function sanitizeAboutHtml(input: string): string {
  if (!input) return "";
  const source = input
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const out: string[] = [];
  const stack: string[] = [];
  const token = /<\/?([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)/g;
  let match: RegExpExecArray | null;
  while ((match = token.exec(source))) {
    if (match[3]) {
      out.push(escapeText(decodeBasicEntities(match[3])));
      continue;
    }
    const tag = canonicalTag(match[1]);
    const closing = match[0].startsWith("</");
    if (!tag) continue;
    if (VOID.has(tag)) {
      if (!closing) out.push("<br>");
      continue;
    }
    if (closing) {
      const index = stack.lastIndexOf(tag);
      if (index < 0) continue;
      while (stack.length > index) {
        out.push(`</${stack.pop()}>`);
      }
      continue;
    }
    if (tag === "a") {
      const hrefMatch = match[2].match(/href\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = hrefMatch ? safeHref(hrefMatch[2] || hrefMatch[3] || hrefMatch[4] || "") : null;
      if (!href) continue;
      out.push(`<a href="${escapeAttr(href)}" rel="noreferrer noopener" target="_blank">`);
      stack.push("a");
      continue;
    }
    out.push(`<${tag}>`);
    stack.push(tag);
  }
  while (stack.length) out.push(`</${stack.pop()}>`);
  const cleaned = out
    .join("")
    .replace(/<p>\s*(<br>)?\s*<\/p>/g, "")
    .replace(/(<br>)+/g, "<br>")
    .trim();
  return purifyOwnerHtml(cleaned);
}

export function purifyOwnerHtml(html: string): string {
  if (!html) return "";
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ["href", "rel", "target"],
    ALLOW_DATA_ATTR: false,
  });
}

export function aboutToDisplayHtml(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (!isProbablyHtml(trimmed)) return sanitizeAboutHtml(plainToHtml(trimmed));
  return sanitizeAboutHtml(trimmed);
}

export function isAboutEmpty(raw?: string | null): boolean {
  if (!raw) return true;
  return stripTags(aboutToDisplayHtml(raw)).length === 0;
}

export function aboutPlainText(raw?: string | null): string {
  if (!raw) return "";
  return stripTags(aboutToDisplayHtml(raw));
}
