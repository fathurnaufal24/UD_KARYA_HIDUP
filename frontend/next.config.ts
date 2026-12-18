import type { NextConfig } from "next";

const backendUrl =
  process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const netlifyUrl = process.env.NETLIFY && (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL);

const nextConfig: NextConfig = {
  ...(netlifyUrl && {
    env: {
      NEXT_PUBLIC_SITE_URL: netlifyUrl,
      NEXT_PUBLIC_API_URL: netlifyUrl,
      NEXT_PUBLIC_SUPABASE_AUTH: "true",
    },
  }),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async rewrites() {
    if (netlifyUrl) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
