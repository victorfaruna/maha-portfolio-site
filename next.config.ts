import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // The parent folder has its own lockfile; keep file watching inside this app.
    root: __dirname,
  },
  // Keep share metadata in <head> even for social apps using an unrecognized
  // crawler or browser user agent; their preview fetchers may not run JavaScript.
  htmlLimitedBots: /.*/,
  async headers() {
    return [
      {
        source: "/dashboard/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  experimental: {
    // Persistent cache compaction stalls requests on this development filesystem.
    turbopackFileSystemCacheForDev: false,
    serverActions: {
      bodySizeLimit: '20mb',
    },
  },
  images: {
    remotePatterns: [
      {
        // Supabase Storage: matches https://<project-ref>.supabase.co/storage/v1/object/public/**
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
