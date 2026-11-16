import type { NextConfig } from "next";

// Optional: proxy /backend/* to the .NET API so the browser talks to one origin
// (use with NEXT_PUBLIC_API_URL=/backend). Handy locally and behind a single domain.
const apiProxy = process.env.API_PROXY_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return apiProxy ? [{ source: "/backend/:path*", destination: `${apiProxy}/:path*` }] : [];
  },
};

export default nextConfig;
