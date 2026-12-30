import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { Price, ProductGrid } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { Icon, type IconName } from "@/components/Icon";
import { Zoom } from "@/components/Zoom";
import { finalPrice, searchProducts } from "@/lib/catalog";
import { getProductBySlug, getSettings, listProducts } from "@/lib/db";
import { formatVnd, lines, telUrl, zaloUrl } from "@/lib/text";
import { OCCASIONS, type Product } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

const SIDE: IconName[] = ["truck", "tag", "heart"];

const summary = (p: Product) => p.description.split("\n")[0].slice(0, 155) ||
  `${p.name} (mã ${p.code}), giá ${formatVnd(finalPrice(p))}. Gồm ${lines(p.contents).join(", ").toLowerCase()}.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProductBySlug((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} – ${p.categoryName}`, description: summary(p), alternates: { canonical: `/san-pham/${p.slug}` },
    openGraph: { title: p.name, description: summary(p), images: [p.image ? `/uploads/${p.image}` : "/brand/logo.png"] },
  };
}

export default async function Page({ params }: Props) {
  const p = getProductBySlug((await params).slug);
  if (!p) notFound();
  const s = getSettings();
  const site = process.env.SITE_URL || "http://localhost:3000";
  const similar = searchProducts(listProducts(), { category: p.categorySlug }).items.filter((x) => x.id !== p.id).slice(0, 4);
  const occasions = OCCASIONS.filter((o) => p.occasions.includes(o.slug));
  const details = [
    ["Thành phần", lines(p.contents).join(", ")], ["Hợp để tặng", occasions.map((o) => o.name).join(", ")],
    ["Khu vực giao", s.deliveryArea], ["Thời gian giao", s.deliveryTime], ["Phí giao", s.deliveryFee],
  ].filter(([, v]) => v);
  const commitments = lines(s.commitments);
  const highlights = lines(s.highlights).map((l) => { const [title, ...rest] = l.split("|"); return [title.trim(), rest.join("|").trim()]; });
  const link = encodeURIComponent(`${site}/san-pham/${p.slug}`);
  const socials: { name: string; color: string; icon: IconName; href: string }[] = [
    { name: s.facebook ? "Facebook của shop" : "Chia sẻ lên Facebook", color: "#1660c9", icon: "facebook", href: s.facebook || `https://www.facebook.com/sharer/sharer.php?u=${link}` },
    { name: "Chia sẻ lên X", color: "#16181c", icon: "x", href: `https://twitter.com/intent/tweet?url=${link}` },
  ];
  if (s.youtube) socials.push({ name: "YouTube của shop", color: "#c4221b", icon: "youtube", href: s.youtube });
  if (s.tiktok) socials.push({ name: "TikTok của shop", color: "#16181c", icon: "tiktok", href: s.tiktok });
  const tel = telUrl(s.hotline), zalo = zaloUrl(s.zalo);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.code, description: summary(p),
    ...(p.image && { image: `${site}/uploads/${p.image}` }),
    offers: { "@type": "Offer", price: finalPrice(p), priceCurrency: "VND", availability: "https://schema.org/InStock", url: `${site}/san-pham/${p.slug}` },
  };

  return (
    <div className="wrap py-8">
      {!p.isSample && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <div className="grid gap-8 md:grid-cols-2 lg:gap-10 xl:grid-cols-[1.05fr_1fr_14.5rem]">
        <div className="relative self-start">
          <Zoom name={p.name} large={<ProductImage product={p} label={false} />}><ProductImage product={p} eager label={false} /></Zoom>
          {p.salePrice && <span className="absolute right-4 top-4 grid size-14 place-items-center rounded-full bg-rose font-bold text-white">−{Math.max(1, Math.round((1 - p.salePrice / p.price) * 100))}%</span>}
          {!p.image && <p className="hint">Hình minh họa, chưa phải ảnh thật.</p>}
        </div>

        <div>
          <nav aria-label="Đường dẫn" className="mb-3 text-sm text-muted">
            <Link href="/" className="hover:underline">Trang chủ</Link> / <Link href="/hoa" className="hover:underline">Sản phẩm</Link> / <Link href={`/danh-muc/${p.categorySlug}`} className="hover:underline">{p.categoryName}</Link> / <strong className="text-ink">{p.name}</strong>
          </nav>
          <h1 className="text-3xl sm:text-4xl">{p.name}</h1>
          <p className="mb-4 mt-1 text-muted">Mã {p.code}{p.isSample && ". Mẫu tạm, giá và thành phần chưa phải thông tin thật."}</p>
          <Price product={p} large />

          <div className="mt-5 rounded-xl border border-line bg-leaf-50 p-5 text-leaf-900">
            {s.productIntro && <p className="mb-4 whitespace-pre-line">{s.productIntro}</p>}
            <p className="font-bold">Quý khách đặt hoa liên hệ</p>
            {tel || zalo ? (
              <p>
                {tel && <>SĐT: <a href={tel} className="font-bold underline">{s.hotline}</a></>}
                {tel && zalo && " hoặc "}
                {zalo && <>Zalo: <a href={zalo} target="_blank" rel="noopener" className="font-bold underline">{s.zalo}</a></>}
                , đọc mã {p.code} để được phục vụ nhanh nhất.
              </p>
            ) : <p>Số điện thoại và Zalo của shop đang được cập nhật.</p>}
          </div>

          {commitments.length > 0 && (
            <ul className="mt-4 divide-y divide-line">
              {commitments.map((c, i) => (
                <li key={i} className={`flex items-start gap-3 py-2.5 ${i === 0 ? "font-bold" : ""}`}><Icon name={i === 0 ? "star" : "check"} className="mt-0.5 size-5 text-leaf-600" />{c}</li>
              ))}
            </ul>
          )}

          <div className="mt-5"><AddToCart id={p.id} name={p.name} /></div>
          <div className="mt-2 grid gap-3 border-t border-line pt-5 sm:grid-cols-2">
            {tel ? <a href={tel} className="btn-main min-h-12 tabular-nums">{s.hotline}</a> : <span className="btn border border-line px-2 text-muted">Hotline đang cập nhật</span>}
            {zalo ? <a href={zalo} target="_blank" rel="noopener" className="btn-line min-h-12">Đặt hoa qua Zalo</a> : <span className="btn border border-line px-2 text-muted">Zalo đang cập nhật</span>}
          </div>
          <ul className="mt-5 flex gap-2.5">
            {socials.map((x) => (
              <li key={x.name}><a href={x.href} target="_blank" rel="noopener" aria-label={x.name} title={x.name} className="grid size-11 place-items-center rounded-full text-white transition-opacity hover:opacity-85" style={{ background: x.color }}><Icon name={x.icon} className="size-5" /></a></li>
            ))}
          </ul>
        </div>

        <aside aria-label="Điểm nổi bật" className="max-xl:border-t max-xl:border-line max-xl:pt-6 md:max-xl:col-span-2 xl:border-l xl:border-line xl:pl-6">
          <ul className="grid gap-5 sm:max-xl:grid-cols-3">
            {highlights.map(([title, text], i) => (
              <li key={i} className="flex items-start gap-3"><Icon name={SIDE[Math.min(i, 2)]} className="size-7 text-leaf-600" /><p><strong className="block">{title}</strong><span className="text-muted">{text}</span></p></li>
            ))}
            <li className="flex items-start gap-3"><Icon name="phone" className="size-7 text-leaf-600" /><p><strong className="block">Hotline mua hàng</strong>{tel ? <a href={tel} className="tabular-nums text-muted underline">{s.hotline}</a> : <span className="text-muted">Đang cập nhật</span>}</p></li>
          </ul>
        </aside>
      </div>

      <section className="mt-14 border-t border-line pt-8">
        <h2 className="text-2xl">Mô tả</h2>
        {p.description && <p className="mt-3 max-w-[65ch] whitespace-pre-line">{p.description}</p>}
        <dl className="mt-4 max-w-3xl divide-y divide-line border-y border-line">
          {details.map(([k, v]) => <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 py-3"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="mt-4 text-sm text-muted">Bạn chọn giờ giao và viết lời nhắn trên thiệp ở bước giỏ hoa.</p>
      </section>
      {similar.length > 0 && <section className="mt-16"><h2 className="mb-5 text-2xl">Mẫu tương tự</h2><ProductGrid products={similar} /></section>}
    </div>
  );
}
