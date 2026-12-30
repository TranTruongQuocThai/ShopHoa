import Link from "next/link";
import { ConfirmButton } from "@/components/admin/ActionForm";
import { PageHead } from "@/components/admin/ui";
import { Price } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { requireAdmin } from "@/lib/auth";
import { commitmentsReviewed, getSettings, listCategories, listProducts } from "@/lib/db";
import { fold } from "@/lib/text";
import type { Product } from "@/lib/types";
import { deleteProductAction, toggleProductAction } from "../actions";

const VIEWS: { slug: string; name: string; test: (p: Product) => boolean }[] = [
  { slug: "", name: "Tất cả", test: () => true },
  { slug: "dang-ban", name: "Đang bán", test: (p) => !p.hidden },
  { slug: "dang-an", name: "Đang ẩn", test: (p) => p.hidden },
  { slug: "giam-gia", name: "Giảm giá", test: (p) => p.salePrice !== null },
  { slug: "mau-tam", name: "Mẫu tạm", test: (p) => p.isSample },
];
const COLS = "md:grid-cols-[minmax(0,1fr)_9rem_12rem_7.5rem_7rem]";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const params = await searchParams;
  const get = (k: string) => (typeof params[k] === "string" ? params[k] : "");
  const q = get("q"), xem = get("xem"), loai = get("loai");
  const all = listProducts({ includeHidden: true });
  const matching = all.filter((p) => (!loai || p.categorySlug === loai) && fold(`${p.name} ${p.code} ${p.categoryName}`).includes(fold(q)));
  const view = VIEWS.find((v) => v.slug === xem) ?? VIEWS[0];
  const products = matching.filter(view.test);
  const href = (slug: string) => {
    const u = new URLSearchParams(Object.entries({ q, loai, xem: slug }).filter(([, v]) => v));
    return u.size ? `/admin?${u}` : "/admin";
  };
  const s = getSettings();
  const reviewed = commitmentsReviewed();
  const samples = all.filter((p) => p.isSample).length;
  const missing = ([["zalo", "số Zalo"], ["hotline", "hotline"], ["address", "địa chỉ"], ["deliveryArea", "khu vực giao"], ["deliveryTime", "thời gian giao"], ["returnPolicy", "chính sách đổi trả"], ["payment", "cách thanh toán"]] as const)
    .filter(([k]) => !s[k]).map(([, n]) => n);

  return (
    <div className="pb-12">
      <PageHead title="Mẫu hoa"><Link href="/admin/hoa/moi" className="btn-main">Thêm mẫu hoa</Link></PageHead>
      {(get("luu") || get("xoa")) && <p role="status" className="mb-5 rounded-xl bg-leaf-100 px-4 py-3 font-semibold text-leaf-900">{get("luu") ? "Đã lưu mẫu hoa." : "Đã xóa mẫu hoa."}</p>}
      {(missing.length > 0 || samples > 0 || !reviewed) && (
        <section className="mb-6 rounded-xl bg-[#fbf0c9] px-4 py-4 sm:px-5">
          <h2 className="text-base">Cần làm trước khi mở bán</h2>
          <ul className="mt-2 space-y-2">
            {missing.length > 0 && <li className="flex flex-wrap items-baseline justify-between gap-x-6"><span>Còn thiếu {missing.join(", ")}.</span><Link className="font-semibold underline" href="/admin/cua-hang">Nhập thông tin</Link></li>}
            {!reviewed && <li className="flex flex-wrap items-baseline justify-between gap-x-6"><span>Cam kết trên trang hoa đang là nội dung soạn sẵn. Kiểm tra rồi bấm lưu.</span><Link className="font-semibold underline" href="/admin/cua-hang">Xem cam kết</Link></li>}
            {samples > 0 && <li className="flex flex-wrap items-baseline justify-between gap-x-6"><span>Còn {samples} mẫu hoa tạm, cần thay bằng ảnh và giá thật.</span><Link className="font-semibold underline" href="/admin?xem=mau-tam">Xem mẫu tạm</Link></li>}
          </ul>
        </section>
      )}

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <nav aria-label="Lọc theo trạng thái" className="overflow-x-auto border-b border-line">
          <ul className="flex px-2">
            {VIEWS.map((v) => (
              <li key={v.slug} className="shrink-0">
                <Link href={href(v.slug)} aria-current={v === view ? "true" : undefined} className="flex min-h-12 items-center gap-1.5 border-b-3 border-transparent px-3 text-muted hover:text-ink focus-visible:-outline-offset-4 aria-[current=true]:border-leaf-700 aria-[current=true]:font-semibold aria-[current=true]:text-leaf-900">
                  {v.name} <span className="text-sm tabular-nums">{matching.filter(v.test).length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <form className="flex flex-wrap gap-2 border-b border-line p-3 sm:px-5">
          {xem && <input type="hidden" name="xem" value={xem} />}
          <input name="q" type="search" aria-label="Tìm mẫu hoa" placeholder="Tìm theo tên hoặc mã" defaultValue={q} className="field min-w-0 grow basis-48 sm:max-w-sm" />
          <select name="loai" aria-label="Danh mục" defaultValue={loai} className="field w-auto max-sm:grow"><option value="">Mọi danh mục</option>{listCategories().map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
          <button className="btn-line">Tìm</button>
          {(q || loai) && <Link href={xem ? `/admin?xem=${xem}` : "/admin"} className="btn px-2 text-leaf-700 underline">Xóa lọc</Link>}
        </form>

        <div aria-hidden="true" className={`hidden gap-4 border-b border-line bg-leaf-50 px-5 py-2.5 text-sm font-semibold text-muted md:grid ${COLS}`}>
          <span>Mẫu hoa</span><span>Danh mục</span><span>Giá</span><span>Hiện trên web</span><span />
        </div>
        <ul className="divide-y divide-line">
          {products.map((p) => (
            <li key={p.id} className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-3 py-3 hover:bg-leaf-50/60 sm:px-5 ${COLS}`}>
              <Link href={`/admin/hoa/${p.id}`} className="group flex min-w-0 items-center gap-4 max-md:col-span-2">
                <span className={`block w-16 shrink-0 overflow-hidden rounded-lg ${p.hidden ? "opacity-45" : ""}`}><ProductImage product={p} label={false} /></span>
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug group-hover:underline">{p.name}</span>
                  <span className="block text-sm text-muted">{p.code}<span className="md:hidden">, {p.categoryName}</span></span>
                  {(p.featured || p.isSample) && <span className="mt-1 flex flex-wrap gap-1.5 text-xs font-semibold">
                    {p.featured && <span className="rounded bg-leaf-100 px-1.5 py-0.5 text-leaf-900">Nổi bật</span>}
                    {p.isSample && <span className="rounded bg-[#fbf0c9] px-1.5 py-0.5 text-[#5f4700]">Mẫu tạm</span>}
                  </span>}
                </span>
              </Link>
              <span className="text-sm max-md:hidden">{p.categoryName}</span>
              <Price product={p} />
              <form action={toggleProductAction} className="flex max-md:justify-self-end">
                <input type="hidden" name="id" value={p.id} /><input type="hidden" name="hidden" value={p.hidden ? "0" : "1"} />
                <button role="switch" aria-checked={!p.hidden} aria-label={`Hiện ${p.name} trên web`} className="switch" />
              </form>
              <div className="flex gap-1 text-sm max-md:col-span-2 max-md:-ml-2 md:justify-end">
                <Link href={`/admin/hoa/${p.id}`} className="flex min-h-11 items-center px-2 font-semibold text-leaf-700 hover:underline">Sửa<span className="sr-only"> {p.name}</span></Link>
                <form action={deleteProductAction}><input type="hidden" name="id" value={p.id} /><ConfirmButton question={`Xóa hẳn mẫu ${p.name} (${p.code})?`} className="min-h-11 px-2 font-semibold text-rose hover:underline">Xóa<span className="sr-only"> {p.name}</span></ConfirmButton></form>
              </div>
            </li>
          ))}
          {!products.length && <li className="px-5 py-14 text-center text-muted">{all.length ? "Không có mẫu nào khớp." : "Chưa có mẫu hoa. Bấm Thêm mẫu hoa để bắt đầu."}</li>}
        </ul>
      </div>
    </div>
  );
}
