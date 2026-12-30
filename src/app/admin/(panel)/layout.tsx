import { AdminNav } from "@/components/admin/AdminNav";
import { logoSrc } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/db";
import { logoutAction } from "../actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const s = getSettings();
  const link = "flex min-h-11 items-center whitespace-nowrap rounded-lg px-2 lg:w-full lg:px-3 text-[0.95rem] text-leaf-100 transition-colors hover:bg-white/10 focus-visible:outline-white";
  return (
    <div className="min-h-dvh bg-[#f5f7f0] lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="flex flex-wrap items-center gap-x-2 gap-y-2 bg-leaf-900 px-4 py-3 text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-y-7 lg:px-4 lg:py-6">
        <div className="flex min-w-0 grow items-center gap-3 lg:grow-0 lg:px-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc(s)} alt="" className="size-11 shrink-0 rounded-full bg-white object-contain p-0.5 lg:size-14" />
          <p className="min-w-0 font-bold leading-tight max-sm:sr-only">{s.shopName}</p>
        </div>
        <AdminNav />
        <div className="flex lg:mt-auto lg:block">
          <a className={link} href="/" target="_blank">Xem web</a>
          <form action={logoutAction}><button className={link}>Đăng xuất</button></form>
        </div>
      </header>
      <main className="min-w-0 px-4 pt-6 sm:px-6 lg:px-10 lg:pt-9"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
