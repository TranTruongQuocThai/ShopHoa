import { formatVnd, isVnPhone } from "./text.ts";

export type OrderLine = { code: string; name: string; qty: number; unitPrice: number };
export type OrderForm = {
  buyerName: string; buyerPhone: string;
  sameRecipient: boolean; recipientName: string; recipientPhone: string;
  address: string; date: string; slot: string;
  messageType: "none" | "card" | "banner"; message: string; note: string;
};
export type OrderErrors = Partial<Record<keyof OrderForm, string>>;

export const EMPTY_ORDER: OrderForm = {
  buyerName: "", buyerPhone: "", sameRecipient: false, recipientName: "", recipientPhone: "",
  address: "", date: "", slot: "", messageType: "none", message: "", note: "",
};

export const subtotal = (items: OrderLine[]) => items.reduce((s, i) => s + i.unitPrice * i.qty, 0);

/** Ngày (YYYY-MM-DD) và số phút trong ngày theo giờ Việt Nam */
export function vnNow(now = new Date()) {
  const d = new Date(now.getTime() + 7 * 3600_000);
  return { date: d.toISOString().slice(0, 10), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

/** Khung giờ của ngày đã chọn có trôi qua chưa. Khung không ghi giờ thì luôn còn. */
export function slotPassed(slot: string, date: string, now = new Date()): boolean {
  const current = vnNow(now);
  if (date !== current.date) return date !== "" && date < current.date;
  const end = /(\d{1,2})[:h](\d{2})?\s*$/.exec(slot);
  return !!end && Number(end[1]) * 60 + Number(end[2] ?? 0) <= current.minutes;
}

export function validateOrder(f: OrderForm, now = new Date()): OrderErrors {
  const e: OrderErrors = {};
  const phoneHint = "Số điện thoại cần đủ 10 số, ví dụ 0901234567.";
  if (!f.buyerName.trim()) e.buyerName = "Vui lòng nhập tên người đặt.";
  if (!isVnPhone(f.buyerPhone)) e.buyerPhone = phoneHint;
  if (!f.sameRecipient) {
    if (!f.recipientName.trim()) e.recipientName = "Vui lòng nhập tên người nhận.";
    if (!isVnPhone(f.recipientPhone)) e.recipientPhone = phoneHint;
  }
  if (!f.address.trim()) e.address = "Vui lòng nhập địa chỉ giao hoa.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) e.date = "Vui lòng chọn ngày giao.";
  else if (f.date < vnNow(now).date) e.date = "Ngày giao đã qua. Vui lòng chọn ngày khác.";
  if (!f.slot) e.slot = "Vui lòng chọn khung giờ.";
  else if (!e.date && slotPassed(f.slot, f.date, now)) e.slot = "Khung giờ này đã qua. Vui lòng chọn khung khác.";
  if (f.messageType !== "none" && !f.message.trim()) e.message = "Vui lòng nhập nội dung, hoặc chọn Không cần.";
  return e;
}

export function buildOrderMessage(shopName: string, items: OrderLine[], f: OrderForm): string {
  const one = (s: string) => s.trim().replace(/\s+/g, " ");
  const buyer = `${one(f.buyerName)} – ${one(f.buyerPhone)}`;
  const out = [
    `ĐẶT HOA – ${shopName}`,
    "",
    ...items.map((i, n) => `${n + 1}. [${i.code}] ${i.name}\n   ${i.qty} x ${formatVnd(i.unitPrice)} = ${formatVnd(i.unitPrice * i.qty)}`),
    "",
    `Tạm tính: ${formatVnd(subtotal(items))} (chưa gồm phí giao)`,
    "",
    `Người đặt: ${buyer}`,
    `Người nhận: ${f.sameRecipient ? buyer : `${one(f.recipientName)} – ${one(f.recipientPhone)}`}`,
    `Địa chỉ: ${one(f.address)}`,
    `Giao: ${f.slot}, ngày ${f.date.split("-").reverse().join("/")}`,
  ];
  if (f.messageType !== "none") out.push(`${f.messageType === "card" ? "Thiệp" : "Băng rôn"}: ${f.message.trim()}`);
  if (f.note.trim()) out.push(`Ghi chú: ${f.note.trim()}`);
  return out.join("\n");
}
