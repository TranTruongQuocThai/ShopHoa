import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Vercel không giữ file do web ghi ra, nên bản chạy ở đó chỉ để xem thử.
  env: { DEMO_MODE: process.env.VERCEL ? "1" : process.env.DEMO_MODE ?? "" },
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }];
  },
};
export default config;
