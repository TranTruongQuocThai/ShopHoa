import { ActionForm } from "@/components/admin/ActionForm";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { PageHead } from "@/components/admin/ui";
import { logoSrc } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/db";
import type { Settings } from "@/lib/types";
import { saveSettingsAction } from "../../actions";

type F = [key: keyof Settings, label: string, hint?: string, rows?: number];
const GROUPS: [title: string, note: string, fields: F[]][] = [
  ["Nhận diện", "Tên và câu giới thiệu hiện ở đầu và cuối trang web.", [["shopName", "Tên shop"], ["tagline", "Câu giới thiệu"]]],
  ["Liên hệ", "Các thông tin này hiện công khai cho khách.", [
    ["zalo", "Số Zalo nhận đơn", "Khách bấm Gửi đơn sẽ mở khung chat với số này."], ["hotline", "Hotline"],
    ["address", "Địa chỉ"], ["hours", "Giờ mở cửa", "Ví dụ: 7:00 – 21:00 hằng ngày"], ["email", "Email"],
    ["facebook", "Link Facebook"], ["youtube", "Link YouTube"], ["tiktok", "Link TikTok", "Dán nguyên link, bắt đầu bằng https://."],
  ]],
  ["Giao hàng", "Dùng chung cho trang sản phẩm, giỏ hoa và chính sách.", [
    ["deliveryArea", "Khu vực giao"], ["deliveryTime", "Thời gian giao", "Chỉ ghi mốc shop chắc chắn làm được."],
    ["deliveryFee", "Phí giao", undefined, 2], ["timeSlots", "Khung giờ khách được chọn", "Mỗi dòng một khung, ví dụ 08:00 – 10:00.", 6],
  ]],
  ["Trang chi tiết hoa", "Hiện ở mọi mẫu hoa.", [
    ["productIntro", "Lời giới thiệu trong khung", undefined, 3],
    ["commitments", "Cam kết của shop", "Mỗi dòng một cam kết, dòng đầu được in đậm. Cũng hiện ở trang chủ. Chỉ giữ những điều shop làm được.", 9],
    ["highlights", "Điểm nổi bật ở cột phải", "Mỗi dòng một mục, dạng: Chữ đậm | chữ thường. Hotline tự thêm vào cuối.", 3],
  ]],
  ["Chính sách", "Khách đọc trước khi đặt hoa.", [
    ["payment", "Cách thanh toán", undefined, 3], ["returnPolicy", "Đổi trả và hoàn tiền", undefined, 5],
  ]],
];

export default async function Page() {
  await requireAdmin();
  const s = getSettings();
  return (
    <>
      <PageHead title="Cửa hàng" note="Sửa ở đây, mọi trang trên web tự cập nhật theo." />
      <ActionForm action={saveSettingsAction} submit="Lưu thông tin" sticky>
        <div className="space-y-5 pb-8">
          {GROUPS.map(([title, note, fields], n) => (
            <section key={title} className="grid gap-x-10 gap-y-5 rounded-xl border border-line bg-white p-4 sm:p-6 lg:grid-cols-[14rem_1fr]">
              <div><h2 className="text-lg">{title}</h2><p className="mt-1 text-sm text-muted">{note}</p></div>
              <div className="max-w-2xl space-y-4">
                {n === 0 && (
                  <div><span className="label">Logo</span><div className="w-44">
                    <ImagePicker name="logo" contain hint="JPG, PNG hoặc WebP, tối đa 8 MB.">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logoSrc(s)} alt="Logo hiện tại" className="size-full bg-white object-contain p-2" />
                    </ImagePicker>
                  </div></div>
                )}
                {fields.map(([key, label, hint, rows]) => (
                  <label key={key} className="block"><span className="label">{label}</span>
                    {rows ? <textarea name={key} rows={rows} defaultValue={s[key]} className="field" />
                      : <input name={key} defaultValue={s[key]} required={key === "shopName"} inputMode={key === "zalo" || key === "hotline" ? "tel" : undefined} className="field" />}
                    {hint && <span className="hint block">{hint}</span>}
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>
      </ActionForm>
    </>
  );
}
