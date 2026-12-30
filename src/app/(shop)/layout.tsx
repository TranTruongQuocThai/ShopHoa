import { ContactDock, Footer, Header } from "@/components/Shell";
import { isDemo } from "@/lib/env";
import { getSettings, listCategories } from "@/lib/db";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  return (
    <div className="flex min-h-dvh flex-col">
      {isDemo() && <p className="bg-[#fbf0c9] px-4 py-2 text-center text-sm">Bản xem thử giao diện. Hoa, giá và cam kết là nội dung mẫu, chưa nhận đặt hàng.</p>}
      <Header settings={settings} categories={listCategories()} />
      <main id="noi-dung" className="grow">{children}</main>
      <Footer settings={settings} />
      <ContactDock settings={settings} />
    </div>
  );
}
