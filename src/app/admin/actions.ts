"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { login, logout, requireAdmin } from "@/lib/auth";
import { DEFAULT_SETTINGS, codeTaken, deleteCategory, deleteProduct, getProduct, getSettings, listCategories, saveCategory, saveProduct, saveSettings, setProductHidden } from "@/lib/db";
import { ImageError, removeImage, storeImage } from "@/lib/images";
import { digits, parseVnd } from "@/lib/text";
import { OCCASIONS, type Settings } from "@/lib/types";

export type FormState = { error?: string; ok?: string };

const str = (f: FormData, key: string, max = 200) => String(f.get(key) ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
const idOf = (f: FormData) => { const n = Number(f.get("id")); return Number.isInteger(n) && n > 0 ? n : null; };
const refresh = () => revalidatePath("/", "layout");

export async function loginAction(_: FormState, f: FormData): Promise<FormState> {
  const error = await login(String(f.get("password") ?? "").trim().slice(0, 200));
  if (error) return { error };
  redirect("/admin");
}

export async function logoutAction() {
  await requireAdmin();
  await logout();
  redirect("/admin/dang-nhap");
}

export async function saveProductAction(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = idOf(f);
  const old = id ? getProduct(id) : null;
  if (id && !old) return { error: "Mẫu hoa này đã bị xóa." };

  const name = str(f, "name", 120);
  const code = str(f, "code", 20).toUpperCase().replace(/\s+/g, "");
  const price = parseVnd(str(f, "price"));
  const saleText = str(f, "salePrice");
  const salePrice = saleText ? parseVnd(saleText) : null;
  const categoryId = Number(f.get("categoryId"));
  if (!name) return { error: "Vui lòng nhập tên hoa." };
  if (!code) return { error: "Vui lòng nhập mã hoa." };
  if (codeTaken(code, id)) return { error: `Mã ${code} đã dùng cho mẫu khác.` };
  if (!listCategories().some((c) => c.id === categoryId)) return { error: "Vui lòng chọn danh mục." };
  if (!price) return { error: "Giá phải là số lớn hơn 0, ví dụ 450.000." };
  if (saleText && !salePrice) return { error: "Giá giảm phải là số, ví dụ 390.000. Để trống nếu không giảm." };
  if (salePrice && salePrice >= price) return { error: "Giá giảm phải thấp hơn giá gốc." };

  let image = old?.image ?? "";
  if (f.get("removeImage") === "on") image = "";
  const file = f.get("image");
  if (file instanceof File && file.size > 0) {
    try { image = await storeImage(file); } catch (e) {
      if (e instanceof ImageError) return { error: e.message };
      throw e;
    }
  }
  saveProduct(id, {
    name, code, price, salePrice, categoryId, image,
    description: str(f, "description", 3000), contents: str(f, "contents", 1000),
    occasions: f.getAll("occasions").map(String).filter((o) => OCCASIONS.some((x) => x.slug === o)),
    featured: f.get("featured") === "on", hidden: f.get("hidden") === "on", isSample: f.get("isSample") === "on",
  });
  if (old?.image && old.image !== image) await removeImage(old.image);
  refresh();
  redirect("/admin?luu=1");
}

export async function toggleProductAction(f: FormData) {
  await requireAdmin();
  const p = getProduct(idOf(f) ?? 0);
  if (p) setProductHidden(p.id, f.get("hidden") === "1");
  refresh();
}

export async function deleteProductAction(f: FormData) {
  await requireAdmin();
  const p = getProduct(idOf(f) ?? 0);
  if (p) {
    deleteProduct(p.id);
    await removeImage(p.image);
  }
  refresh();
  redirect("/admin?xoa=1");
}

export async function saveCategoryAction(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = idOf(f);
  const name = str(f, "name", 60);
  if (!name) return { error: "Vui lòng nhập tên danh mục." };
  if (id && !listCategories().some((c) => c.id === id)) return { error: "Danh mục này đã bị xóa." };
  saveCategory(id, { name, description: str(f, "description", 300), sort: Math.trunc(Number(f.get("sort"))) || 0 });
  refresh();
  return { ok: "Đã lưu." };
}

export async function deleteCategoryAction(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  if (!deleteCategory(idOf(f) ?? 0)) return { error: "Danh mục còn mẫu hoa. Hãy chuyển hoặc xóa các mẫu đó trước." };
  refresh();
  return {};
}

export async function saveSettingsAction(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const values: Partial<Settings> = {};
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) if (key !== "logo" && f.has(key)) values[key] = str(f, key, 3000);
  if (!values.shopName) return { error: "Vui lòng nhập tên shop." };
  for (const [key, label] of [["hotline", "Hotline"], ["zalo", "Zalo"]] as const) {
    const v = values[key];
    if (v && (!/^[+\d\s.()-]+$/.test(v) || digits(v).length < 8)) return { error: `${label} chỉ gồm chữ số, ví dụ 0901 234 567.` };
  }
  for (const [key, label] of [["facebook", "Facebook"], ["youtube", "YouTube"], ["tiktok", "TikTok"]] as const) {
    const v = values[key];
    if (v && !/^https:\/\/\S+$/.test(v)) return { error: `Link ${label} phải bắt đầu bằng https://` };
  }
  const oldLogo = getSettings().logo;
  const file = f.get("logo");
  if (file instanceof File && file.size > 0) {
    try { values.logo = await storeImage(file, 1000); } catch (e) {
      if (e instanceof ImageError) return { error: e.message };
      throw e;
    }
  }
  saveSettings(values);
  if (values.logo && oldLogo) await removeImage(oldLogo);
  refresh();
  return { ok: "Đã lưu thông tin cửa hàng." };
}
