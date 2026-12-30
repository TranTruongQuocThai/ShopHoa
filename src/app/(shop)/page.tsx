import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { logoSrc } from "@/components/Shell";
import { searchProducts } from "@/lib/catalog";
import { getSettings, listCategories, listProducts } from "@/lib/db";
import { lines } from "@/lib/text";
import { OCCASIONS } from "@/lib/types";

const STEPS = [
  ["Chọn hoa", "Thêm mẫu bạn thích vào giỏ, hoặc tìm theo dịp và giá."],
  ["Điền nơi giao", "Nhập người nhận, địa chỉ, khung giờ và lời nhắn trên thiệp."],
  ["Gửi qua Zalo", "Web soạn sẵn nội dung đơn. Bạn chỉ cần dán vào khung chat với shop."],
];

export default function Home() {
  const s = getSettings();
  const products = listProducts();
  const groups = listCategories()
    .map((c) => ({ ...c, ...searchProducts(products, { category: c.slug }) }))
    .filter((c) => c.total > 0);
  const commitments = lines(s.commitments);

  return (
    <>
      <section className="wrap grid items-center gap-6 py-8 md:grid-cols-[1.15fr_1fr] md:gap-12 md:py-12">
        <div className="max-md:order-2">
          <h1 className="text-4xl leading-[1.15] text-leaf-700 sm:text-5xl lg:text-6xl">Bạn muốn gửi hoa nhân dịp gì?</h1>
          <p className="mt-4 max-w-[52ch] text-lg text-muted">Chọn một dịp để xem mẫu hợp ý, rồi đặt giờ giao và gửi đơn cho shop qua Zalo.</p>
          <ul className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {OCCASIONS.map((o) => (
              <li key={o.slug}><Link href={`/hoa?dip=${o.slug}`} className="flex min-h-14 items-center rounded-lg bg-leaf-100 px-4 font-semibold text-leaf-900 transition-colors hover:bg-leaf-700 hover:text-white">{o.name}</Link></li>
            ))}
          </ul>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc(s)} alt={`${s.shopName}. ${s.tagline}`} width={1000} height={1000} fetchPriority="high" className="mx-auto w-full max-w-60 object-contain mix-blend-multiply md:max-w-lg" />
      </section>

      <section className="bg-leaf-50 py-10">
        <div className="wrap">
          <h2 className="mb-5 text-2xl">Danh mục hoa</h2>
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-7">
            {groups.map((c) => (
              <li key={c.id}>
                <Link href={`/danh-muc/${c.slug}`} className="group block text-center">
                  <span className="block overflow-hidden rounded-xl"><ProductImage product={c.items[0]} label={false} /></span>
                  <span className="mt-2 block font-semibold leading-snug group-hover:underline">{c.name}</span>
                  <span className="text-sm text-muted">{c.total} mẫu</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {groups.map((c) => (
        <section key={c.id} className="wrap pt-14">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl">{c.name}</h2>
            <Link href={`/danh-muc/${c.slug}`} className="shrink-0 py-2 font-semibold text-leaf-700 underline">Xem tất cả</Link>
          </div>
          <ProductGrid products={c.items.slice(0, 4)} />
        </section>
      ))}
      {!groups.length && <p className="wrap py-16 text-center text-lg">Shop đang cập nhật mẫu hoa. Mời bạn quay lại sau.</p>}

      <section className="wrap mt-16 grid gap-10 border-t border-line pt-12 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl">Đặt hoa trong ba bước</h2>
        <ol className="grid gap-8 sm:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title}><h3 className="text-lg text-leaf-700">{i + 1}. {title}</h3><p className="mt-1 text-muted">{text}</p></li>
          ))}
        </ol>
      </section>

      {commitments.length > 0 && (
        <section className="wrap mt-14 grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-10">
          <h2 className="text-3xl">Shop cam kết</h2>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">{commitments.map((c) => <li key={c} className="border-b border-line pb-3">{c}</li>)}</ul>
        </section>
      )}
    </>
  );
}
