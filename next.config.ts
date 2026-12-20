import type { NextConfig } from "next";
import { apiRewriteDestination } from "./lib/apiRewrite";
import {
  AUTH_PAGE_CACHE_HEADERS,
  BOOKSLOT_IMAGE_REMOTE_PATTERNS,
  bookslotSecurityHeaders,
} from "./lib/security/httpHeaders";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  allowedDevOrigins: ["*.trycloudflare.com"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: bookslotSecurityHeaders({
          enforceHttps: process.env.NODE_ENV === "production",
        }),
      },
      {
        source: "/admin/:path*",
        headers: AUTH_PAGE_CACHE_HEADERS,
      },
      {
        source: "/auth/:path*",
        headers: AUTH_PAGE_CACHE_HEADERS,
      },
      {
        source: "/onboarding/:path*",
        headers: AUTH_PAGE_CACHE_HEADERS,
      },
      {
        source: "/bookslot-push-sw.js",
        headers: [
          { key: "Service-Worker-Allowed", value: "/" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/admin", destination: "/admin/calendar", permanent: false },
      { source: "/admin/gallery", destination: "/admin/services", permanent: false },
      { source: "/admin/analytics", destination: "/admin/calendar", permanent: false },
      { source: "/admin/staff", destination: "/admin/calendar", permanent: false },
      { source: "/admin/qr", destination: "/admin/integrations", permanent: false },
      { source: "/admin/settings/security", destination: "/admin/account", permanent: false },
      { source: "/admin/security", destination: "/admin/account", permanent: false },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: apiRewriteDestination(
          process.env.API_PROXY_ORIGIN || process.env.NEXT_PUBLIC_API_BASE_URL,
        ),
      },
    ];
  },
  images: {
    remotePatterns: BOOKSLOT_IMAGE_REMOTE_PATTERNS,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
