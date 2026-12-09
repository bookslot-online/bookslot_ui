import type { NextConfig } from "next";
import {
  BOOKSLOT_IMAGE_REMOTE_PATTERNS,
  BOOKSLOT_SECURITY_HEADERS,
} from "./lib/security/httpHeaders";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  allowedDevOrigins: ["*.trycloudflare.com"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: BOOKSLOT_SECURITY_HEADERS,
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
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://127.0.0.1:9999/api/:path*",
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
