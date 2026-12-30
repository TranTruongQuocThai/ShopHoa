import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Category, Product, Settings } from "./types.ts";
import { isDemo } from "./env.ts";
import { loadSamples } from "./samples.ts";
import { slugify } from "./text.ts";

export const dataDir = () => process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data");

export const DEFAULT_SETTINGS: Settings = {
  shopName: "Dalat Flowers",
  tagline: "Hoa trao tay - Gửi trọn yêu thương",
  logo: "",
  hotline: "",
  zalo: "",
  email: "",
  address: "",
  hours: "",
  deliveryArea: "",
  deliveryTime: "",
  deliveryFee: "Miễn phí nội thành. Khu vực khác shop báo phí khi xác nhận đơn.",
  timeSlots: "08:00 – 10:00\n10:00 – 12:00\n13:00 – 15:00\n15:00 – 17:00\n17:00 – 19:00\n19:00 – 21:00",
  commitments: [
    "Giao hoa hỏa tốc trong vòng 30-60 phút", "Gửi hình trước và sau khi giao", "Miễn phí giao hoa nội thành",
    "Miễn phí thiệp, băng rôn trị giá 50.000đ", "Báo ngay khi giao hoa thành công", "Xuất hóa đơn VAT nếu khách có nhu cầu",
    "Hoàn tiền 100% nếu khách không hài lòng", "Giảm 5% cho đơn hàng tiếp theo",
  ].join("\n"),
  returnPolicy: "",
  payment: "",
  productIntro: "Mỗi mẫu hoa được chăm chút theo lời nhắn của bạn, để người nhận cảm thấy được yêu thương ngay khi mở cửa.",
  highlights: "Giao tận nơi | trong 30-60 phút\nMua hàng tiết kiệm | giảm 5% cho đơn tiếp theo",
  facebook: "",
  youtube: "",
  tiktok: "",
};

const holder = globalThis as unknown as { __hoaDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (holder.__hoaDb) return holder.__hoaDb;
  let file = ":memory:";
  if (!isDemo()) {
    mkdirSync(path.join(dataDir(), "uploads"), { recursive: true });
    file = path.join(dataDir(), "shop.db");
  }
  const d = new DatabaseSync(file);
  d.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '', sort INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      price INTEGER NOT NULL CHECK (price > 0), sale_price INTEGER CHECK (sale_price > 0 AND sale_price < price),
      description TEXT NOT NULL DEFAULT '', contents TEXT NOT NULL DEFAULT '', occasions TEXT NOT NULL DEFAULT '[]',
      image TEXT NOT NULL DEFAULT '', art TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0, is_sample INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);
  holder.__hoaDb = d;
  if (isDemo()) loadSamples();
  return d;
}

export function closeDb() {
  holder.__hoaDb?.close();
  holder.__hoaDb = undefined;
}

// ---------- Danh mục ----------
export function listCategories(): Category[] {
  return db().prepare("SELECT id, slug, name, description, sort FROM categories ORDER BY sort, id").all()
    .map((r) => ({ ...r })) as unknown as Category[];
}

export type CategoryInput = { name: string; description: string; sort: number };

export function saveCategory(id: number | null, c: CategoryInput): number {
  if (id) {
    db().prepare("UPDATE categories SET name=?, description=?, sort=? WHERE id=?").run(c.name, c.description, c.sort, id);
    return id;
  }
  const r = db().prepare("INSERT INTO categories (slug, name, description, sort) VALUES (?,?,?,?)")
    .run(uniqueSlug("categories", c.name), c.name, c.description, c.sort);
  return Number(r.lastInsertRowid);
}

/** Trả về false nếu danh mục còn sản phẩm */
export function deleteCategory(id: number): boolean {
  if (db().prepare("SELECT 1 FROM products WHERE category_id=? LIMIT 1").get(id)) return false;
  db().prepare("DELETE FROM categories WHERE id=?").run(id);
  return true;
}

// ---------- Sản phẩm ----------
const SELECT = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p JOIN categories c ON c.id = p.category_id`;

type Row = Record<string, string | number | null>;

function toProduct(r: Row): Product {
  return {
    id: r.id as number, slug: r.slug as string, code: r.code as string, name: r.name as string,
    categoryId: r.category_id as number, categoryName: r.category_name as string, categorySlug: r.category_slug as string,
    price: r.price as number, salePrice: r.sale_price as number | null,
    description: r.description as string, contents: r.contents as string, occasions: JSON.parse(r.occasions as string),
    image: r.image as string, art: r.art as string,
    featured: !!r.featured, hidden: !!r.hidden, isSample: !!r.is_sample,
  };
}

export function listProducts(opts: { includeHidden?: boolean } = {}): Product[] {
  const where = opts.includeHidden ? "" : " WHERE p.hidden = 0";
  return (db().prepare(`${SELECT}${where} ORDER BY p.id DESC`).all() as Row[]).map(toProduct);
}

export function getProduct(id: number): Product | null {
  const r = db().prepare(`${SELECT} WHERE p.id = ?`).get(id) as Row | undefined;
  return r ? toProduct(r) : null;
}

export function getProductBySlug(slug: string): Product | null {
  const r = db().prepare(`${SELECT} WHERE p.slug = ? AND p.hidden = 0`).get(slug) as Row | undefined;
  return r ? toProduct(r) : null;
}

export type ProductInput = Pick<Product, "code" | "name" | "categoryId" | "price" | "salePrice" | "description" |
  "contents" | "occasions" | "image" | "featured" | "hidden" | "isSample"> & { art?: string };

export function codeTaken(code: string, exceptId: number | null): boolean {
  return !!db().prepare("SELECT 1 FROM products WHERE code = ? AND id <> ?").get(code, exceptId ?? 0);
}

export function saveProduct(id: number | null, p: ProductInput): number {
  const values = [p.code, p.name, p.categoryId, p.price, p.salePrice, p.description, p.contents,
    JSON.stringify(p.occasions), p.image, Number(p.featured), Number(p.hidden), Number(p.isSample)];
  if (id) {
    // Giữ nguyên slug để link đã chia sẻ không bị hỏng.
    db().prepare(`UPDATE products SET code=?, name=?, category_id=?, price=?, sale_price=?, description=?, contents=?,
      occasions=?, image=?, featured=?, hidden=?, is_sample=? WHERE id=?`).run(...values, id);
    return id;
  }
  const r = db().prepare(`INSERT INTO products (code, name, category_id, price, sale_price, description, contents,
    occasions, image, featured, hidden, is_sample, slug, art) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(...values, uniqueSlug("products", p.name), p.art ?? "");
  return Number(r.lastInsertRowid);
}

export function setProductHidden(id: number, hidden: boolean) {
  db().prepare("UPDATE products SET hidden=? WHERE id=?").run(Number(hidden), id);
}

export function deleteProduct(id: number) {
  db().prepare("DELETE FROM products WHERE id=?").run(id);
}

function uniqueSlug(table: "products" | "categories", name: string): string {
  const base = slugify(name);
  const taken = db().prepare(`SELECT 1 FROM ${table} WHERE slug = ?`);
  let slug = base;
  for (let i = 2; taken.get(slug); i++) slug = `${base}-${i}`;
  return slug;
}

// ---------- Thông tin cửa hàng ----------
export function getSettings(): Settings {
  const rows = db().prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
}

/** Chủ shop đã tự lưu cam kết chưa, hay web vẫn dùng nội dung soạn sẵn */
export function commitmentsReviewed(): boolean {
  return !!db().prepare("SELECT 1 FROM settings WHERE key = 'commitments'").get();
}

export function saveSettings(values: Partial<Settings>) {
  const stmt = db().prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  db().exec("BEGIN");
  try {
    for (const [k, v] of Object.entries(values)) if (k in DEFAULT_SETTINGS) stmt.run(k, v);
    db().exec("COMMIT");
  } catch (e) {
    db().exec("ROLLBACK");
    throw e;
  }
}
