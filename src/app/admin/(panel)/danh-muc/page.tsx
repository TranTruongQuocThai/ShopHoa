import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { PageHead, Panel } from "@/components/admin/ui";
import { ProductImage } from "@/components/ProductImage";
import { requireAdmin } from "@/lib/auth";
import { listCategories, listProducts } from "@/lib/db";
import type { Category } from "@/lib/types";
import { deleteCategoryAction, saveCategoryAction } from "../../actions";

const Fields = ({ c, nextSort }: { c?: Category; nextSort?: number }) => (
  <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_7rem]">
    {c && <input type="hidden" name="id" value={c.id} />}
    <label><span className="label">Tên danh mục</span><input name="name" required maxLength={60} defaultValue={c?.name} className="field" /></label>
    <label><span className="label">Thứ tự</span><input name="sort" type="number" defaultValue={c?.sort ?? nextSort} className="field" /></label>
    <label className="sm:col-span-2"><span className="label">Mô tả ngắn</span><textarea name="description" rows={2} maxLength={300} defaultValue={c?.description} className="field" /></label>
  </div>
);

export default async function Page() {
  await requireAdmin();
  const categories = listCategories();
  const products = listProducts({ includeHidden: true });
  return (
    <div className="pb-12">
      <PageHead title="Danh mục" note="Số thứ tự nhỏ hiện trước. Danh mục chưa có mẫu hoa sẽ không hiện ở trang chủ." />
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_21rem]">
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
          {categories.map((c) => {
            const own = products.filter((p) => p.categoryId === c.id);
            const cover = own.find((p) => p.featured) ?? own[0];
            return (
              <li key={c.id}>
                <details className="group">
                  <summary className="flex items-center gap-4 px-4 py-3 hover:bg-leaf-50 focus-visible:-outline-offset-4 sm:px-5">
                    <span className="block size-14 shrink-0 overflow-hidden rounded-lg bg-leaf-100">{cover && <ProductImage product={cover} label={false} />}</span>
                    <span className="min-w-0 grow"><span className="block font-semibold">{c.name}</span><span className="block text-sm text-muted">{own.length ? `${own.length} mẫu hoa` : "Chưa có mẫu hoa"}</span></span>
                    <span className="font-semibold text-leaf-700"><span className="group-open:hidden">Sửa</span><span className="hidden group-open:inline">Đóng</span></span>
                  </summary>
                  <div className="border-t border-line bg-leaf-50/60 px-4 py-5 sm:px-5">
                    <ActionForm action={saveCategoryAction} submit="Lưu danh mục"><Fields c={c} /></ActionForm>
                    {own.length
                      ? <p className="mt-4 text-sm"><Link href={`/admin?loai=${c.slug}`} className="font-semibold text-leaf-700 underline">Xem {own.length} mẫu hoa trong danh mục</Link></p>
                      : <ActionForm action={deleteCategoryAction} submit="Xóa danh mục trống" submitClass="btn-danger" confirm={`Xóa danh mục ${c.name}?`} className="mt-4"><input type="hidden" name="id" value={c.id} /></ActionForm>}
                  </div>
                </details>
              </li>
            );
          })}
          {!categories.length && <li className="px-5 py-14 text-center text-muted">Chưa có danh mục. Thêm danh mục đầu tiên để bắt đầu đăng hoa.</li>}
        </ul>
        <Panel title="Thêm danh mục">
          <ActionForm key={categories.length} action={saveCategoryAction} submit="Thêm danh mục"><Fields nextSort={Math.max(0, ...categories.map((c) => c.sort)) + 10} /></ActionForm>
        </Panel>
      </div>
    </div>
  );
}
