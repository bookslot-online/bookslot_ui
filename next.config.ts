import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/.well-known/bimi/logo.svg",
        headers: [
          { key: "Content-Type", value: "image/svg+xml; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=86400" },
        ],
      },
      {
        source: "/.well-known/bimi/vmc.pem",
        headers: [
          { key: "Content-Type", value: "application/pem-certificate-chain" },
          { key: "Cache-Control", value: "public, max-age=86400" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  env: {
    // Use custom APP_ENV variable to distinguish between dev and prod
    // Set APP_ENV=production when building for production
    NEXT_PUBLIC_APP_ENV: process.env.APP_ENV || process.env.NODE_ENV || "development",
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Make qrcode work in client components
      config.resolve.fallback = {
        ...config.resolve.fallback,
        canvas: false,
        fs: false,
      };
    }
    return config;
  },
};

export default nextConfig;
