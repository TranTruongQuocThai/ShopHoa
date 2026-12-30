import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

const dir = mkdtempSync(path.join(tmpdir(), "hoa-"));
process.env.DATA_DIR = dir;
const store = await import("../src/lib/db.ts");
const { searchProducts } = await import("../src/lib/catalog.ts");
const { fold, formatVnd, parseVnd, slugify, zaloUrl } = await import("../src/lib/text.ts");
const { EMPTY_ORDER, buildOrderMessage, slotPassed, subtotal, validateOrder } = await import("../src/lib/order-message.ts");
const session = await import("../src/lib/session.ts");
after(() => { store.closeDb(); rmSync(dir, { recursive: true }); });

const cat = store.saveCategory(null, { name: "Bó hoa", description: "", sort: 1 });
const base = { categoryId: cat, salePrice: null, description: "", contents: "", occasions: [] as string[], image: "", featured: false, hidden: false, isSample: false };

test("chữ và tiền", () => {
  assert.equal(fold("Hoa Hồng ĐỎ"), "hoa hong do");
  assert.equal(slugify("Điều Ước  Vàng!"), "dieu-uoc-vang");
  assert.equal(formatVnd(1250000), "1.250.000 ₫");
  assert.equal(parseVnd("450.000 đ"), 450000);
  assert.equal(parseVnd("-5"), null);
  assert.equal(zaloUrl("0901 234 567"), "https://zalo.me/0901234567");
  assert.equal(zaloUrl(""), null);
});

test("lưu, tìm không dấu, lọc, ẩn sản phẩm", () => {
  const a = store.saveProduct(null, { ...base, code: "A1", name: "Hồng Đỏ", price: 600000, salePrice: 450000, occasions: ["tinh-yeu"] });
  const b = store.saveProduct(null, { ...base, code: "A2", name: "Hồng Đỏ", price: 900000 });
  assert.notEqual(store.getProduct(a)!.slug, store.getProduct(b)!.slug);
  const ids = (q: object) => searchProducts(store.listProducts(), q).items.map((p) => p.id);
  assert.deepEqual(ids({ q: "hong do", sort: "gia-tang" }), [a, b]);
  assert.deepEqual(ids({ price: "duoi-500" }), [a], "lọc theo giá đã giảm");
  assert.deepEqual(ids({ occasion: "tinh-yeu" }), [a]);
  assert.deepEqual(ids({ q: "a2" }), [b]);
  store.setProductHidden(b, true);
  assert.deepEqual(ids({ q: "a2" }), []);
  assert.equal(store.getProductBySlug(store.getProduct(b)!.slug), null);
  assert.equal(store.deleteCategory(cat), false);
  assert.ok(store.codeTaken("A1", b) && !store.codeTaken("A1", a));
  store.closeDb();
  assert.equal(store.getProduct(a)!.salePrice, 450000, "còn dữ liệu sau khi mở lại");
});

const order = { ...EMPTY_ORDER, buyerName: "An", buyerPhone: "0901234567", recipientName: "Bình", recipientPhone: "0912345678",
  address: "1 Lê Lợi", date: "2027-02-14", slot: "08:00 – 10:00", messageType: "card" as const, message: "Chúc mừng!" };

test("nội dung đơn Zalo", () => {
  const items = [{ code: "A1", name: "Hồng Đỏ", qty: 2, unitPrice: 450000 }, { code: "B1", name: "Lan", qty: 1, unitPrice: 100000 }];
  assert.equal(subtotal(items), 1000000);
  const m = buildOrderMessage("Tiệm", items, order);
  for (const s of ["[A1] Hồng Đỏ", "2 x 450.000 ₫ = 900.000 ₫", "Tạm tính: 1.000.000 ₫", "An – 0901234567", "Bình – 0912345678", "08:00 – 10:00, ngày 14/02/2027", "Thiệp: Chúc mừng!"])
    assert.ok(m.includes(s), s);
  assert.ok(!m.includes("Ghi chú"));
});

test("kiểm tra đơn", () => {
  const now = new Date("2027-02-14T02:00:00Z"); // 09:00 giờ Việt Nam
  assert.deepEqual(validateOrder(order, now), {});
  assert.equal(slotPassed("08:00 – 10:00", "2027-02-14", new Date("2027-02-14T03:00:00Z")), true);
  assert.ok(validateOrder({ ...order, date: "2027-02-13" }, now).date);
  assert.deepEqual(Object.keys(validateOrder(EMPTY_ORDER, now)), ["buyerName", "buyerPhone", "recipientName", "recipientPhone", "address", "date", "slot"]);
});

test("mật khẩu, phiên, giới hạn thử", async () => {
  const h = await session.hashPassword("mat-khau-dai");
  assert.ok(await session.verifyPassword("mat-khau-dai", h));
  assert.ok(!(await session.verifyPassword("sai", h)) && !(await session.verifyPassword("", "")));
  const t = session.createToken("k", 1000);
  assert.ok(session.verifyToken(t, "k", 2000));
  assert.ok(!session.verifyToken(t, "khac", 2000));
  assert.ok(!session.verifyToken(t, "k", 1000 + session.SESSION_HOURS * 3600_000));
  assert.ok(!session.verifyToken(t.replace(/^\d/, "9"), "k", 2000) && !session.verifyToken(undefined, "k"));
  const l = new session.AttemptLimiter(2, 100);
  l.fail("x", 0); l.fail("x", 1);
  assert.ok(l.blocked("x", 50) && !l.blocked("y", 50) && !l.blocked("x", 200));
});

test("mọi thao tác quản trị đều kiểm tra đăng nhập trước tiên", () => {
  const src = readFileSync("src/app/admin/actions.ts", "utf8");
  const bodies = src.split(/^export async function /m).slice(1);
  assert.ok(bodies.length >= 7);
  for (const b of bodies) {
    const name = b.slice(0, b.indexOf("("));
    if (name === "loginAction") continue;
    assert.match(b, /^[^\n]*\{\n  await requireAdmin\(\);/, name);
  }
});
