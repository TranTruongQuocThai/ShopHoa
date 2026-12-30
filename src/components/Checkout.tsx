"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { setQty, useCart } from "@/lib/cart";
import { EMPTY_ORDER, buildOrderMessage, slotPassed, subtotal, validateOrder, vnNow, type OrderErrors, type OrderForm } from "@/lib/order-message";
import { formatVnd } from "@/lib/text";
import { ProductImage } from "./ProductImage";
import { QtyInput } from "./QtyInput";

type LiveItem = { id: number; slug: string; code: string; name: string; image: string; art: string; unitPrice: number };
type Props = { shopName: string; slots: string[]; zalo: string | null; tel: string | null; hotline: string; deliveryFee: string; deliveryArea: string };

/** Sao chép ngay trong lúc bấm, để mở Zalo liền sau đó mà không bị trình duyệt chặn. */
function copyNow(text: string): boolean {
  const el = document.createElement("textarea");
  el.value = text;
  el.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  document.body.append(el);
  el.select();
  el.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { /* xử lý ở nơi gọi */ }
  el.remove();
  return ok;
}

export function Checkout({ shopName, slots, zalo, tel, hotline, deliveryFee, deliveryArea }: Props) {
  const cart = useCart();
  const [live, setLive] = useState<LiveItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState<OrderForm>(EMPTY_ORDER);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [sent, setSent] = useState<{ text: string; copied: boolean } | null>(null);
  const [today, setToday] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const ids = cart.map((i) => i.id).sort((a, b) => a - b).join(",");

  useEffect(() => setToday(vnNow().date), []);
  useEffect(() => {
    if (!ids) return;
    const stop = new AbortController();
    setFailed(false);
    fetch(`/api/cart?ids=${ids}`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((list: LiveItem[]) => setLive(list))
      .catch((e) => { if (e.name !== "AbortError") setFailed(true); });
    return () => stop.abort();
  }, [ids, attempt]);
  useEffect(() => { if (sent) resultRef.current?.focus(); }, [sent]);

  if (!cart.length) return (
    <div className="rounded-xl bg-leaf-50 px-6 py-14 text-center">
      <p className="text-lg font-semibold">Giỏ của bạn chưa có hoa.</p>
      <Link href="/hoa" className="btn-main mt-5">Chọn hoa</Link>
    </div>
  );
  if (failed) return (
    <div className="rounded-xl bg-leaf-50 px-6 py-14 text-center" role="alert">
      <p className="text-lg font-semibold">Không tải được giá hoa. Kiểm tra kết nối mạng rồi thử lại.</p>
      <button type="button" className="btn-main mt-5" onClick={() => setAttempt((n) => n + 1)}>Thử lại</button>
    </div>
  );
  if (!live) return <p role="status">Đang tải giỏ hoa…</p>;

  const items = cart.flatMap((c) => { const p = live.find((l) => l.id === c.id); return p ? [{ ...p, qty: c.qty }] : []; });
  const gone = cart.filter((c) => !live.some((l) => l.id === c.id));

  const change = <K extends keyof OrderForm>(key: K, value: OrderForm[K]) => {
    setForm((f) => ({ ...f, [key]: value, ...(key === "date" && slotPassed(f.slot, String(value)) ? { slot: "" } : {}) }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setSent(null);
  };
  const changeQty = (id: number, qty: number) => { setQty(id, qty); setSent(null); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateOrder(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const text = buildOrderMessage(shopName, items, form);
    const copied = copyNow(text);
    setSent({ text, copied });
    if (zalo && copied) window.open(zalo, "_blank", "noopener");
  };

  const field = (key: keyof OrderForm, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={uid + key}>{label}</label>
      <input id={uid + key} name={key} className="field" value={String(form[key])} onChange={(e) => change(key, e.target.value as never)}
        aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${uid}${key}-e` : undefined} maxLength={200} {...extra} />
      {errors[key] && <p id={`${uid}${key}-e`} className="err">{errors[key]}</p>}
    </div>
  );
  const legend = "mb-3 text-xl font-bold";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <div>
        {gone.length > 0 && (
          <div className="mb-5 rounded-lg bg-[#fbeaf0] p-4" role="alert">
            <p>{gone.length} mẫu trong giỏ không còn bán và không được tính vào đơn.</p>
            <button type="button" className="mt-1 min-h-10 font-semibold text-rose underline" onClick={() => gone.forEach((g) => setQty(g.id, 0))}>Bỏ khỏi giỏ</button>
          </div>
        )}
        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <li key={i.id} className="grid grid-cols-[5.5rem_1fr] gap-4 py-4 sm:grid-cols-[7rem_1fr]">
              <Link href={`/san-pham/${i.slug}`} className="self-start overflow-hidden rounded-lg" tabIndex={-1} aria-hidden="true"><ProductImage product={i} label={false} /></Link>
              <div>
                <div className="flex justify-between gap-3">
                  <Link href={`/san-pham/${i.slug}`} className="font-semibold hover:underline">{i.name}</Link>
                  <strong className="shrink-0 tabular-nums">{formatVnd(i.unitPrice * i.qty)}</strong>
                </div>
                <p className="text-sm text-muted">Mã {i.code}, {formatVnd(i.unitPrice)} mỗi phần</p>
                <div className="mt-3 flex items-center gap-4">
                  <QtyInput value={i.qty} onChange={(n) => changeQty(i.id, n)} name={i.name} />
                  <button type="button" className="min-h-11 text-sm underline" onClick={() => changeQty(i.id, 0)}>Xóa<span className="sr-only"> {i.name}</span></button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {items.length > 0 && (
          <form ref={formRef} id={`${uid}form`} onSubmit={submit} noValidate className="mt-10 space-y-9">
            <fieldset>
              <legend className={legend}>Người đặt</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("buyerName", "Tên của bạn", { autoComplete: "name" })}
                {field("buyerPhone", "Số điện thoại", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
              </div>
            </fieldset>
            <fieldset>
              <legend className={legend}>Người nhận</legend>
              <label className="mb-3 flex min-h-11 items-center gap-3">
                <input type="checkbox" className="size-5 accent-leaf-700" checked={form.sameRecipient} onChange={(e) => change("sameRecipient", e.target.checked)} />Tôi là người nhận hoa
              </label>
              {!form.sameRecipient && (
                <div className="mb-4 grid gap-4 sm:grid-cols-2">
                  {field("recipientName", "Tên người nhận")}
                  {field("recipientPhone", "Số điện thoại người nhận", { type: "tel", inputMode: "tel" })}
                </div>
              )}
              {field("address", "Địa chỉ giao hoa", { autoComplete: "street-address", placeholder: "Số nhà, đường, phường, thành phố" })}
              {deliveryArea && <p className="hint">Khu vực giao: {deliveryArea}</p>}
            </fieldset>
            <fieldset>
              <legend className={legend}>Thời gian giao</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("date", "Ngày giao", { type: "date", min: today || undefined })}
                <div>
                  <label className="label" htmlFor={`${uid}slot`}>Khung giờ</label>
                  <select id={`${uid}slot`} name="slot" className="field" value={form.slot} onChange={(e) => change("slot", e.target.value)} aria-invalid={!!errors.slot} aria-describedby={errors.slot ? `${uid}slot-e` : undefined}>
                    <option value="">Chọn khung giờ</option>
                    {slots.map((s) => { const off = slotPassed(s, form.date); return <option key={s} value={s} disabled={off}>{s}{off ? " (đã qua)" : ""}</option>; })}
                  </select>
                  {errors.slot && <p id={`${uid}slot-e`} className="err">{errors.slot}</p>}
                </div>
              </div>
            </fieldset>
            <fieldset>
              <legend className={legend}>Lời nhắn gửi kèm</legend>
              <div className="mb-3 flex flex-wrap gap-x-6">
                {([["none", "Không cần"], ["card", "Thiệp"], ["banner", "Băng rôn"]] as const).map(([v, name]) => (
                  <label key={v} className="flex min-h-11 items-center gap-2"><input type="radio" name="messageType" className="size-5 accent-leaf-700" checked={form.messageType === v} onChange={() => change("messageType", v)} />{name}</label>
                ))}
              </div>
              {form.messageType !== "none" && (
                <div className="mb-4">
                  <label className="label" htmlFor={`${uid}message`}>Nội dung {form.messageType === "card" ? "thiệp" : "băng rôn"}</label>
                  <textarea id={`${uid}message`} name="message" rows={3} maxLength={400} className="field" value={form.message} onChange={(e) => change("message", e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? `${uid}message-e` : undefined} />
                  {errors.message && <p id={`${uid}message-e`} className="err">{errors.message}</p>}
                </div>
              )}
              {field("note", "Ghi chú cho shop (không bắt buộc)")}
            </fieldset>
          </form>
        )}
      </div>

      {items.length > 0 && (
        <aside className="self-start rounded-xl bg-leaf-50 p-5 lg:sticky lg:top-5">
          <h2 className="text-xl">Tạm tính</h2>
          <p className="mt-2 text-3xl font-bold tabular-nums">{formatVnd(subtotal(items))}</p>
          <p className="mt-2 text-sm text-muted">Chưa gồm phí giao. {deliveryFee}</p>
          {!zalo && <p className="mt-4 rounded-lg bg-white p-3 text-sm" role="note">Shop chưa cập nhật số Zalo. Bạn vẫn sao chép được nội dung đơn{tel ? ` và gọi ${hotline} để đặt` : ""}.</p>}
          <button form={`${uid}form`} className="btn-main mt-5 w-full">{zalo ? "Gửi đơn qua Zalo" : "Sao chép nội dung đơn"}</button>
          {zalo && <p className="mt-2 text-sm text-muted">Web sẽ sao chép đơn rồi mở Zalo. Bạn dán vào khung chat và bấm gửi. Shop nhận đơn khi có tin nhắn của bạn.</p>}
          {Object.values(errors).some(Boolean) && <p className="err mt-3" role="alert">Còn thông tin cần điền hoặc sửa trong đơn.</p>}
          {sent && (
            <div ref={resultRef} tabIndex={-1} className="mt-5 border-t border-line pt-5 outline-none">
              <p className="font-semibold" role="status">{!sent.copied ? "Trình duyệt không cho sao chép tự động. Hãy chọn và chép nội dung dưới đây." : zalo ? "Đã sao chép đơn. Dán vào khung chat Zalo để gửi cho shop." : "Đã sao chép nội dung đơn."}</p>
              <textarea readOnly rows={10} aria-label="Nội dung đơn" className="field mt-3 text-sm" value={sent.text} onFocus={(e) => e.target.select()} />
              <div className="mt-3 grid gap-2">
                {zalo && <a href={zalo} target="_blank" rel="noopener" className="btn bg-[#0061d5] text-white hover:bg-[#004ba6]">Mở Zalo</a>}
                <button type="button" className="btn-line" onClick={() => setSent({ text: sent.text, copied: copyNow(sent.text) })}>Sao chép lại</button>
                {tel && <a href={tel} className="btn-line">Gọi {hotline}</a>}
              </div>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
