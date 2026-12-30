import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { logoSrc } from "@/components/Shell";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { getSettings } from "@/lib/db";
import { loginAction } from "../actions";

export default async function Page() {
  if (await isAdmin()) redirect("/admin");
  const s = getSettings();
  return (
    <main className="grid min-h-dvh place-items-center bg-leaf-900 px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl bg-white p-7 sm:p-9">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc(s)} alt={s.shopName} className="mx-auto size-36 object-contain" />
        <h1 className="mb-6 mt-4 text-center text-2xl">Đăng nhập quản trị</h1>
        {adminConfigured() ? (
          <ActionForm action={loginAction} submit="Đăng nhập" submitClass="btn-main w-full" className="space-y-4">
            <label className="block"><span className="label">Mật khẩu</span><input name="password" type="password" autoComplete="current-password" required autoFocus className="field" /></label>
          </ActionForm>
        ) : isDemo() ? <p>Đây là bản xem thử nên trang quản trị đang tắt.</p> : <p>Chưa đặt mật khẩu. Chạy lệnh <code>npm run set-password</code> trong thư mục web rồi khởi động lại.</p>}
        <p className="mt-5 text-center"><a href="/" className="text-leaf-700 underline">Về trang web</a></p>
      </div>
    </main>
  );
}
