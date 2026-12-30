import Link from "next/link";
import { PRICE_RANGES, SORTS, searchProducts } from "@/lib/catalog";
import { listCategories, listProducts } from "@/lib/db";
import { OCCASIONS } from "@/lib/types";
import { ProductGrid } from "./ProductCard";

export type ListingParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function Listing({ title, description, category = "", params }: {
  title: string; description?: string; category?: string; params: ListingParams;
}) {
  const now = { q: one(params.q).slice(0, 100), dip: one(params.dip), gia: one(params.gia), "sap-xep": one(params["sap-xep"]) };
  const { items, total, page, pages } = searchProducts(listProducts(), {
    q: now.q, category, occasion: now.dip, price: now.gia, sort: now["sap-xep"], page: Number(one(params.trang)),
  });
  const path = category ? `/danh-muc/${category}` : "/hoa";
  const href = (change: Record<string, string>, base = path) => {
    const q = new URLSearchParams(Object.entries({ ...now, ...change }).filter(([, v]) => v));
    return q.size ? `${base}?${q}` : base;
  };
  const active = [now.q, now.dip, now.gia].filter(Boolean).length;

  const group = (label: string, links: { name: string; href: string; on: boolean }[]) => (
    <div>
      <h2 className="mb-1 text-base">{label}</h2>
      <ul className="-mx-3 flex flex-wrap lg:block">
        {links.map((l) => <li key={l.name}><Link href={l.href} scroll={false} aria-current={l.on || undefined} className="chip lg:flex">{l.name}</Link></li>)}
      </ul>
    </div>
  );
  const filters = (
    <div className="space-y-6">
      {group("Loại hoa", [{ name: "Tất cả", href: href({}, "/hoa"), on: !category },
        ...listCategories().map((c) => ({ name: c.name, href: href({}, `/danh-muc/${c.slug}`), on: c.slug === category }))])}
      {group("Dịp tặng", [{ name: "Mọi dịp", href: href({ dip: "" }), on: !now.dip },
        ...OCCASIONS.map((o) => ({ name: o.name, href: href({ dip: o.slug }), on: o.slug === now.dip }))])}
      {group("Khoảng giá", [{ name: "Mọi mức giá", href: href({ gia: "" }), on: !now.gia },
        ...PRICE_RANGES.map((r) => ({ name: r.name, href: href({ gia: r.slug }), on: r.slug === now.gia }))])}
    </div>
  );

  return (
    <div className="wrap py-8">
      <nav aria-label="Đường dẫn" className="mb-3 text-sm text-muted"><Link href="/" className="underline">Trang chủ</Link> / {title}</nav>
      <h1 className="text-3xl sm:text-4xl">{now.q ? `Kết quả cho “${now.q}”` : title}</h1>
      {description && <p className="mt-2 max-w-[65ch] text-muted">{description}</p>}
      <div className="mt-7 grid gap-8 lg:grid-cols-[13.5rem_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          <details className="mb-4 rounded-lg border border-line bg-white lg:hidden">
            <summary className="flex min-h-12 items-center justify-between px-4 font-semibold">Lọc hoa{active > 0 && ` (${active})`}<span aria-hidden="true">+</span></summary>
            <div className="border-t border-line p-4">{filters}</div>
          </details>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p>{total} mẫu hoa</p>
            <ul aria-label="Sắp xếp" className="flex flex-wrap">
              {SORTS.map((s) => <li key={s.slug}><Link href={href({ "sap-xep": s.slug })} scroll={false} aria-current={s.slug === now["sap-xep"] || undefined} className="chip px-2.5">{s.name}</Link></li>)}
            </ul>
          </div>
          {items.length ? <ProductGrid products={items} /> : (
            <div className="rounded-xl bg-leaf-50 px-6 py-14 text-center">
              <p className="text-lg font-semibold">Chưa có mẫu nào khớp lựa chọn này.</p>
              <p className="mt-1 text-muted">Thử bỏ bớt bộ lọc hoặc tìm bằng từ khác.</p>
              <Link href="/hoa" className="btn-main mt-5">Xem tất cả hoa</Link>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Trang" className="mt-10 flex flex-wrap justify-center gap-1">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={href({ trang: n > 1 ? String(n) : "" })} aria-current={n === page || undefined} aria-label={`Trang ${n}`} className="chip min-w-11 justify-center">{n}</Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
