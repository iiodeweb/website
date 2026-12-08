import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Preserve the server origin for internal language rewrites, including loopback hosts.
  skipProxyUrlNormalize: true,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.iiode.com" }],
        destination: "https://iiode.com/:path*",
        permanent: true,
      },
      {
        source: "/en/:path*",
        destination: "/:path*",
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        // This directory contains versioned filenames; bump them when media changes.
        source: "/assets/Re27/video/hero/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/assets/Re27/exploded/optimized/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ]
  },
}

export default nextConfig
