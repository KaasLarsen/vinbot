import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** /vine, /tilbud og feed-tunge sider overstiger ofte default 60s under SSG på Vercel. */
  staticPageGenerationTimeout: 180,
  async redirects() {
    return [
      { source: "/:path*", destination: "https://www.saltet.dk/", permanent: true },
    ];
  },
};

export default nextConfig;
