import type { Product } from "./types.ts";
import { fold } from "./text.ts";

export const PRICE_RANGES = [
  { slug: "duoi-500", name: "Dưới 500.000 ₫", min: 0, max: 499_999 },
  { slug: "500-1000", name: "500.000 – 1.000.000 ₫", min: 500_000, max: 1_000_000 },
  { slug: "1000-2000", name: "Trên 1 – 2 triệu", min: 1_000_001, max: 2_000_000 },
  { slug: "tren-2000", name: "Trên 2 triệu", min: 2_000_001, max: Infinity },
] as const;

export const SORTS = [
  { slug: "", name: "Nổi bật" },
  { slug: "moi", name: "Mới nhất" },
  { slug: "gia-tang", name: "Giá thấp đến cao" },
  { slug: "gia-giam", name: "Giá cao đến thấp" },
] as const;

export const PAGE_SIZE = 12;

export type Query = { q?: string; category?: string; occasion?: string; price?: string; sort?: string; page?: number };

export const finalPrice = (p: Pick<Product, "price" | "salePrice">) => p.salePrice ?? p.price;

export function searchProducts(all: Product[], query: Query) {
  const words = fold(query.q ?? "").split(/\s+/).filter(Boolean);
  const range = PRICE_RANGES.find((r) => r.slug === query.price);
  const found = all.filter((p) => {
    if (query.category && p.categorySlug !== query.category) return false;
    if (query.occasion && !p.occasions.includes(query.occasion)) return false;
    const price = finalPrice(p);
    if (range && (price < range.min || price > range.max)) return false;
    if (words.length) {
      const hay = fold(`${p.name} ${p.code} ${p.categoryName} ${p.contents}`);
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  found.sort((a, b) => {
    if (query.sort === "gia-tang") return finalPrice(a) - finalPrice(b) || b.id - a.id;
    if (query.sort === "gia-giam") return finalPrice(b) - finalPrice(a) || b.id - a.id;
    if (query.sort === "moi") return b.id - a.id;
    return Number(b.featured) - Number(a.featured) || a.id - b.id;
  });
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(query.page || 1)), pages);
  return { items: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: found.length, page, pages };
}
