import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.coverr.co" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Strip debug logging from production, but keep errors and warnings: they are
  // how failed emails and database errors show up in the host's logs.
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  // Performance optimizations
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  reactCompiler: true,
};
export default nextConfig;
