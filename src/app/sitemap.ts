import type { MetadataRoute } from "next";
import { POLICY_LINKS } from "@/components/Shell";
import { listCategories, listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.SITE_URL || "http://localhost:3000";
  return ["", "/hoa", "/lien-he", ...POLICY_LINKS.map(([s]) => `/chinh-sach/${s}`),
    ...listCategories().map((c) => `/danh-muc/${c.slug}`),
    ...listProducts().filter((p) => !p.isSample).map((p) => `/san-pham/${p.slug}`)].map((u) => ({ url: site + u }));
}
