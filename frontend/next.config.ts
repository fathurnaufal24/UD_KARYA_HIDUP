import type { NextConfig } from "next";
import path from "node:path";

const backendUrl =
  process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const onVercel = process.env.VERCEL === "1" && process.env.VERCEL_ENV !== "development";
const production = process.env.VERCEL_ENV === "production";
const host = (production && process.env.VERCEL_PROJECT_PRODUCTION_URL) || process.env.VERCEL_URL;
const siteUrl = (production && process.env.NEXT_PUBLIC_SITE_URL) || (host && `https://${host}`);

if (onVercel && !siteUrl) throw new Error("Aktifkan System Environment Variables di Vercel.");

const nextConfig: NextConfig = {
  ...(onVercel && siteUrl && {
    // Hanya build Vercel yang menyertakan API Express di pages/api/*.mjs.
    pageExtensions: ["tsx", "ts", "jsx", "js", "mjs"],
    outputFileTracingRoot: path.resolve(__dirname, ".."),
    env: {
      NEXT_PUBLIC_SITE_URL: siteUrl,
      NEXT_PUBLIC_API_URL: siteUrl,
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
    if (onVercel) return [];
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
