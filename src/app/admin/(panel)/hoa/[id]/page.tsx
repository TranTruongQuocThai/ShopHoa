import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { PageHead, Panel, Switch } from "@/components/admin/ui";
import { ProductImage } from "@/components/ProductImage";
import { requireAdmin } from "@/lib/auth";
import { getProduct, listCategories } from "@/lib/db";
import { formatVnd } from "@/lib/text";
import { OCCASIONS } from "@/lib/types";
import { saveProductAction } from "../../../actions";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = id === "moi" ? null : getProduct(Number(id) || 0);
  if (id !== "moi" && !p) notFound();
  const money = (n?: number | null) => (n ? formatVnd(n).replace(" ₫", "") : "");
  return (
    <>
      <Link href="/admin" className="mb-2 inline-flex min-h-10 items-center text-leaf-700 underline">Quay lại danh sách</Link>
      <PageHead title={p ? p.name : "Thêm mẫu hoa"}>
        {p && !p.hidden && <a href={`/san-pham/${p.slug}`} target="_blank" className="btn-line">Xem trên web</a>}
      </PageHead>
      <ActionForm action={saveProductAction} submit="Lưu mẫu hoa" sticky extra={<Link href="/admin" className="btn px-3 text-leaf-700 hover:underline">Hủy</Link>}>
        {p && <input type="hidden" name="id" value={p.id} />}
        <div className="grid items-start gap-5 pb-8 lg:grid-cols-[1fr_19rem]">
          <div className="space-y-5">
            <Panel title="Thông tin chính">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2"><span className="label">Tên hoa</span><input name="name" required maxLength={120} defaultValue={p?.name} className="field" /></label>
                <label><span className="label">Mã hoa</span><input name="code" required maxLength={20} defaultValue={p?.code} placeholder="BH05" className="field uppercase" /></label>
                <label><span className="label">Danh mục</span>
                  <select name="categoryId" required defaultValue={p?.categoryId ?? ""} className="field"><option value="" disabled>Chọn danh mục</option>{listCategories().map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                </label>
              </div>
            </Panel>
            <Panel title="Giá bán">
              <div className="grid gap-4 sm:grid-cols-2">
                <label><span className="label">Giá (₫)</span><input name="price" required inputMode="numeric" defaultValue={money(p?.price)} placeholder="450.000" className="field tabular-nums" /></label>
                <label><span className="label">Giá giảm (₫)</span><input name="salePrice" inputMode="numeric" defaultValue={money(p?.salePrice)} className="field tabular-nums" /><span className="hint block">Để trống nếu không giảm.</span></label>
              </div>
            </Panel>
            <Panel title="Nội dung">
              <label className="block"><span className="label">Thành phần</span><textarea name="contents" rows={4} defaultValue={p?.contents} placeholder={"Hồng đỏ\nBaby trắng"} className="field" /><span className="hint block">Mỗi dòng một loại hoa.</span></label>
              <label className="mt-4 block"><span className="label">Mô tả</span><textarea name="description" rows={4} defaultValue={p?.description} className="field" /></label>
            </Panel>
            <Panel title="Dịp tặng" note="Khách lọc hoa theo các dịp này.">
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((o) => (
                  <label key={o.slug} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3.5 hover:bg-leaf-50 has-checked:border-leaf-700 has-checked:bg-leaf-100 has-checked:font-semibold">
                    <input type="checkbox" name="occasions" value={o.slug} defaultChecked={p?.occasions.includes(o.slug)} className="size-4 accent-leaf-700" />{o.name}
                  </label>
                ))}
              </div>
            </Panel>
          </div>
          <div className="space-y-5 max-lg:order-first lg:sticky lg:top-6">
            <Panel title="Ảnh hoa">
              <div className="max-w-72">
                <ImagePicker name="image" removable={!!p?.image} hint="JPG, PNG hoặc WebP, tối đa 8 MB. Ảnh vuông đẹp nhất.">{p ? <ProductImage product={p} eager /> : undefined}</ImagePicker>
              </div>
            </Panel>
            <Panel title="Hiển thị">
              <div className="-my-3 divide-y divide-line">
                <Switch name="featured" on={p?.featured} title="Nổi bật" note="Xếp lên đầu danh sách" />
                <Switch name="hidden" on={p?.hidden} title="Ẩn khỏi web" note="Khách không nhìn thấy mẫu này" />
                {p?.isSample && <Switch name="isSample" on title="Mẫu tạm" note="Tắt khi ảnh và giá đã là thật" />}
              </div>
            </Panel>
          </div>
        </div>
      </ActionForm>
    </>
  );
}
