export const BOOKSLOT_SECURITY_HEADERS: { key: string; value: string }[] = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), autoplay=*",
  },
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob: https:; font-src 'self' https://fonts.gstatic.com data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://maps.googleapis.com https://maps.gstatic.com; connect-src 'self' https://bookslot.online https://*.bookslot.online http://127.0.0.1:9999 http://localhost:9999 https://maps.googleapis.com https://maps.gstatic.com; worker-src 'self'; upgrade-insecure-requests",
  },
];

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
