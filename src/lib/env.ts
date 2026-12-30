/** Bản xem thử: chỉ có hoa mẫu trong bộ nhớ, tắt quản trị. Tự bật khi build trên Vercel (xem next.config.ts). */
export const isDemo = () => process.env.DEMO_MODE === "1";

export function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, "");
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}
