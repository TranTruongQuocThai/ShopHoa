import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { POLICY_LINKS } from "@/components/Shell";
import { getSettings } from "@/lib/db";
import { lines } from "@/lib/text";
import type { Settings } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };
const WAIT = "Shop đang cập nhật mục này. Vui lòng hỏi shop trước khi đặt.";

/** Mỗi mục: [tiêu đề, nội dung]. Thông tin giao hàng và đổi trả lấy từ trang quản trị. */
function sections(slug: string, s: Settings): [string, string][] {
  switch (slug) {
    case "huong-dan-mua-hang": return [
      ["Chọn hoa", "Tìm mẫu theo loại hoa, dịp tặng hoặc khoảng giá, rồi thêm vào giỏ."],
      ["Điền thông tin giao", "Trong giỏ hoa, nhập người đặt, người nhận, địa chỉ, ngày và khung giờ. Bạn có thể kèm lời nhắn trên thiệp hoặc băng rôn."],
      ["Gửi đơn qua Zalo", "Bấm Gửi đơn qua Zalo. Web sao chép nội dung đơn và mở khung chat với shop. Dán nội dung rồi bấm gửi."],
      ["Chờ shop xác nhận", "Đơn được nhận khi shop trả lời, xác nhận mẫu hoa, giờ giao và phí giao."],
      ["Thanh toán", s.payment || WAIT],
    ];
    case "giao-nhan": return [
      ["Khu vực giao", s.deliveryArea || WAIT],
      ["Thời gian giao", s.deliveryTime || WAIT],
      ["Phí giao", s.deliveryFee || WAIT],
      ["Khung giờ có thể chọn", lines(s.timeSlots).join("\n") || WAIT],
    ];
    case "doi-tra": return [["Đổi trả và hoàn tiền", s.returnPolicy || WAIT]];
    case "bao-mat": return [
      ["Thông tin bạn nhập khi đặt hoa", "Tên, số điện thoại, địa chỉ và lời nhắn chỉ dùng để soạn nội dung đơn ngay trên trình duyệt của bạn. Web không gửi hay lưu các thông tin này trên máy chủ."],
      ["Khi bạn gửi đơn", "Shop chỉ nhận thông tin sau khi bạn tự dán và gửi qua Zalo. Tin nhắn khi đó theo chính sách bảo mật của Zalo."],
      ["Giỏ hoa", "Các mẫu bạn chọn được lưu trong trình duyệt để không mất khi tải lại trang. Xóa dữ liệu trình duyệt sẽ xóa giỏ."],
    ];
    default: return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: POLICY_LINKS.find(([s]) => s === slug)?.[1] };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const title = POLICY_LINKS.find(([s]) => s === slug)?.[1];
  if (!title) notFound();
  return (
    <div className="wrap max-w-3xl! py-10">
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      {sections(slug, getSettings()).map(([h, text]) => (
        <section key={h} className="mt-8"><h2 className="text-xl">{h}</h2><p className="mt-2 max-w-[65ch] whitespace-pre-line">{text}</p></section>
      ))}
    </div>
  );
}
