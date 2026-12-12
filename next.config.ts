import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL:
      (
        process.env.NEXT_PUBLIC_API_URL ||
        "https://api.aladdinglobalb2b.com"
      ).replace(/\/+$/, ""),
  },
};

export default nextConfig;
