import { createHash } from "node:crypto";
import { EXTENSION_ATTR_STRIP_SCRIPT } from "@/lib/hydration/extensionAttrStripScript";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme/themeBootstrapScript";

export type BookslotHeader = { key: string; value: string };

function sha256Csp(source: string): string {
  return `'sha256-${createHash("sha256").update(source, "utf8").digest("base64")}'`;
}

const SCRIPT_SRC_HASHES = [
  sha256Csp(THEME_BOOTSTRAP_SCRIPT),
  sha256Csp(EXTENSION_ATTR_STRIP_SCRIPT),
].join(" ");

const IMG_SRC =
  "img-src 'self' data: blob: https://bookslot.online https://*.bookslot.online https://*.r2.dev https://maps.googleapis.com https://maps.gstatic.com https://*.googleapis.com https://*.gstatic.com https://challenges.cloudflare.com";

const MEDIA_SRC =
  "media-src 'self' blob: https://bookslot.online https://*.bookslot.online https://*.r2.dev";

function contentSecurityPolicy(enforceHttps: boolean): string {
  const connectLocal = enforceHttps
    ? ""
    : " http://127.0.0.1:9999 http://localhost:9999";
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    IMG_SRC,
    MEDIA_SRC,
    "font-src 'self' https://fonts.gstatic.com data:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `script-src 'self' ${SCRIPT_SRC_HASHES} https://maps.googleapis.com https://maps.gstatic.com https://challenges.cloudflare.com`,
    "frame-src 'self' https://challenges.cloudflare.com",
    `connect-src 'self' https://bookslot.online https://*.bookslot.online${connectLocal} https://maps.googleapis.com https://maps.gstatic.com`,
    "worker-src 'self'",
  ].join("; ");
}

const BASE_HEADERS: BookslotHeader[] = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), autoplay=*",
  },
];

export function bookslotSecurityHeaders(options?: {
  enforceHttps?: boolean;
}): BookslotHeader[] {
  const enforceHttps = options?.enforceHttps ?? true;
  const headers: BookslotHeader[] = [...BASE_HEADERS];
  if (enforceHttps) {
    headers.splice(3, 0, {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    });
  }
  const csp = contentSecurityPolicy(enforceHttps);
  headers.push({
    key: "Content-Security-Policy",
    value: enforceHttps ? `${csp}; upgrade-insecure-requests` : csp,
  });
  return headers;
}

/** Production browser headers (HSTS + HTTPS upgrade). */
export const BOOKSLOT_SECURITY_HEADERS: BookslotHeader[] = bookslotSecurityHeaders({
  enforceHttps: true,
});

export const BOOKSLOT_IMAGE_REMOTE_PATTERNS: {
  protocol?: "http" | "https";
  hostname: string;
  port?: string;
  pathname?: string;
}[] = [
  { protocol: "http", hostname: "localhost", pathname: "/**" },
  { protocol: "http", hostname: "127.0.0.1", pathname: "/**" },
  { protocol: "https", hostname: "bookslot.online", pathname: "/**" },
  { protocol: "https", hostname: "**.bookslot.online", pathname: "/**" },
];
