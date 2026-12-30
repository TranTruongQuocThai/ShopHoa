import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { getSettings } from "@/lib/db";
import "./globals.css";
import { isDemo, siteUrl } from "@/lib/env";

const font = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700"], variable: "--font-vn" });

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  const description = `${s.shopName}: xem mẫu hoa, chọn giờ giao và gửi đơn qua Zalo. ${s.tagline}.`;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${s.shopName} | Shop hoa tươi`, template: `%s | ${s.shopName}` },
    description,
    robots: isDemo() ? { index: false, follow: false } : undefined,
    openGraph: { type: "website", locale: "vi_VN", siteName: s.shopName, images: ["/brand/logo.png"] },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={font.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
