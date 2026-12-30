import { ContactDock, Footer, Header } from "@/components/Shell";
import { getSettings, listCategories } from "@/lib/db";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  return (
    <div className="flex min-h-dvh flex-col">
      <Header settings={settings} categories={listCategories()} />
      <main id="noi-dung" className="grow">{children}</main>
      <Footer settings={settings} />
      <ContactDock settings={settings} />
    </div>
  );
}
