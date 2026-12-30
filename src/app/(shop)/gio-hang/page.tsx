import type { Metadata } from "next";
import { Checkout } from "@/components/Checkout";
import { getSettings } from "@/lib/db";
import { lines, telUrl, zaloUrl } from "@/lib/text";

export const metadata: Metadata = { title: "Giỏ hoa", robots: { index: false } };

export default function Page() {
  const s = getSettings();
  return (
    <div className="wrap py-8">
      <h1 className="mb-6 text-3xl sm:text-4xl">Giỏ hoa</h1>
      <Checkout shopName={s.shopName} slots={lines(s.timeSlots)} zalo={zaloUrl(s.zalo)} tel={telUrl(s.hotline)} hotline={s.hotline} deliveryFee={s.deliveryFee} deliveryArea={s.deliveryArea} />
    </div>
  );
}
