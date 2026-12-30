import type { Metadata } from "next";
import { getSettings } from "@/lib/db";
import { telUrl, zaloUrl } from "@/lib/text";

export const metadata: Metadata = { title: "Liên hệ" };

export default function Page() {
  const s = getSettings();
  const tel = telUrl(s.hotline), zalo = zaloUrl(s.zalo);
  const wait = "Đang cập nhật";
  const link = "font-semibold text-leaf-700 underline";
  const rows: [string, React.ReactNode][] = [
    ["Hotline", tel ? <a className={link} href={tel}>{s.hotline}</a> : wait],
    ["Zalo", zalo ? <a className={link} href={zalo} target="_blank" rel="noopener">{s.zalo}</a> : wait],
    ["Địa chỉ", s.address ? <>{s.address}. <a className={link} target="_blank" rel="noopener" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`}>Xem bản đồ</a></> : wait],
    ["Giờ mở cửa", s.hours || wait],
    ["Email", s.email ? <a className={link} href={`mailto:${s.email}`}>{s.email}</a> : wait],
  ];
  return (
    <div className="wrap max-w-3xl! py-10">
      <h1 className="text-3xl sm:text-4xl">Liên hệ {s.shopName}</h1>
      <dl className="mt-8 divide-y divide-line border-y border-line text-lg">
        {rows.map(([k, v]) => <div key={k} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </div>
  );
}
