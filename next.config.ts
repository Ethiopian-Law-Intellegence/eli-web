import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "192.168.0.106",
    "192.168.*.*",
    "10.*.*.*",
    "*.local",
    "*.ngrok-free.app",
    "*.trycloudflare.com",
  ],
  async rewrites() {
    const backendOrigin = (
      process.env.ELI_BACKEND_ORIGIN ||
      process.env.NEXT_PUBLIC_ELI_API_URL?.replace(/\/api\/v1\/?$/, "") ||
      "http://localhost:8001"
    ).replace(/\/$/, "");
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
    ];
  },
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
