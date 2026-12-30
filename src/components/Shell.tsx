import Link from "next/link";
import type { Category, Settings } from "@/lib/types";
import { telUrl, zaloUrl } from "@/lib/text";
import { CartLink } from "./CartLink";

export const POLICY_LINKS = [
  ["huong-dan-mua-hang", "Hướng dẫn mua hàng"],
  ["giao-nhan", "Giao nhận"],
  ["doi-tra", "Đổi trả"],
  ["bao-mat", "Bảo mật thông tin"],
] as const;

export const logoSrc = (s: Settings) => (s.logo ? `/uploads/${s.logo}` : "/brand/logo.webp");

const Search = ({ className }: { className: string }) => (
  <form action="/hoa" role="search" className={className}>
    <label className="flex grow">
      <span className="sr-only">Tìm hoa</span>
      <input name="q" type="search" placeholder="Tìm theo tên, mã hoặc loại hoa" className="field rounded-r-none border-r-0" />
    </label>
    <button className="btn-main rounded-l-none">Tìm</button>
  </form>
);

export function Header({ settings: s, categories }: { settings: Settings; categories: Category[] }) {
  const tel = telUrl(s.hotline);
  return (
    <header className="border-b border-line bg-paper">
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:block focus:p-3">Đến nội dung chính</a>
      <div className="wrap flex items-center gap-4 py-3 lg:gap-8">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc(s)} alt="" width={64} height={64} className="size-14 shrink-0 object-contain mix-blend-multiply sm:size-16" />
          <span className="text-lg font-bold leading-tight text-leaf-700 sm:text-xl">{s.shopName}</span>
        </Link>
        <Search className="hidden max-w-xl grow md:flex" />
        <div className="ml-auto flex items-center gap-5">
          {tel && <a href={tel} className="hidden text-right leading-tight lg:block"><span className="block text-sm text-muted">Gọi đặt hoa</span><strong className="tabular-nums">{s.hotline}</strong></a>}
          <CartLink />
        </div>
      </div>
      <Search className="wrap flex pb-3 md:hidden" />
      <nav aria-label="Danh mục hoa" className="bg-leaf-700 text-white">
        <ul className="wrap flex gap-1 overflow-x-auto px-2 sm:px-4">
          {[{ slug: "", name: "Tất cả hoa" }, ...categories].map((c) => (
            <li key={c.slug} className="shrink-0">
              <Link href={c.slug ? `/danh-muc/${c.slug}` : "/hoa"} className="flex min-h-11 items-center px-2.5 text-[0.95rem] hover:bg-leaf-900 focus-visible:-outline-offset-4 focus-visible:outline-white">{c.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function Footer({ settings: s }: { settings: Settings }) {
  const tel = telUrl(s.hotline), zalo = zaloUrl(s.zalo);
  const none = <span className="text-leaf-300">Đang cập nhật</span>;
  return (
    <footer className="mt-20 bg-leaf-900 text-white">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-2xl font-bold">{s.shopName}</p>
          <p className="mt-2 text-leaf-100">{s.tagline}</p>
        </div>
        <div>
          <h2 className="mb-3 text-base">Liên hệ</h2>
          <ul className="space-y-2">
            <li>Hotline: {tel ? <a href={tel} className="underline">{s.hotline}</a> : none}</li>
            <li>Zalo: {zalo ? <a href={zalo} target="_blank" rel="noopener" className="underline">{s.zalo}</a> : none}</li>
            <li>Địa chỉ: {s.address || none}</li>
            {s.hours && <li>Giờ mở cửa: {s.hours}</li>}
            {s.email && <li>Email: <a href={`mailto:${s.email}`} className="underline">{s.email}</a></li>}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-base">Thông tin</h2>
          <ul className="space-y-2">
            {POLICY_LINKS.map(([slug, name]) => <li key={slug}><Link className="hover:underline" href={`/chinh-sach/${slug}`}>{name}</Link></li>)}
            <li><Link className="hover:underline" href="/lien-he">Liên hệ</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

/** Nút liên hệ nổi: thanh dưới màn hình trên điện thoại, góc phải trên máy tính */
export function ContactDock({ settings: s }: { settings: Settings }) {
  const tel = telUrl(s.hotline), zalo = zaloUrl(s.zalo);
  if (!tel && !zalo) return null;
  return (
    <>
      <div className="h-16 bg-leaf-900 md:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-20 flex gap-2 border-t border-line bg-white p-2 md:inset-x-auto md:bottom-5 md:right-5 md:rounded-xl md:border md:shadow-lg">
        {tel && <a href={tel} className="btn-line grow px-4">Gọi shop</a>}
        {zalo && <a href={zalo} target="_blank" rel="noopener" className="btn grow bg-[#0061d5] px-4 text-white hover:bg-[#004ba6]">Chat Zalo</a>}
      </div>
    </>
  );
}
