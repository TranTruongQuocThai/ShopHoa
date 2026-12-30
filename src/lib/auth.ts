import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isDemo } from "./env.ts";
import { AttemptLimiter, SESSION_HOURS, createToken, verifyPassword, verifyToken } from "./session.ts";

const COOKIE = "hoa_admin";
const WINDOW = 15 * 60_000;
const holder = globalThis as unknown as { __perIp?: AttemptLimiter; __total?: AttemptLimiter };
const perIp = (holder.__perIp ??= new AttemptLimiter(8, WINDOW));
const total = (holder.__total ??= new AttemptLimiter(100, WINDOW));

/** Khóa ký gồm cả mật khẩu đã băm: đổi mật khẩu là mọi phiên cũ hết hiệu lực. */
function signingKey(): string | null {
  const { SESSION_SECRET: secret, ADMIN_PASSWORD_HASH: hash } = process.env;
  return !isDemo() && secret && secret.length >= 32 && hash ? `${secret}|${hash}` : null;
}

export const adminConfigured = () => signingKey() !== null;

export async function isAdmin(): Promise<boolean> {
  const key = signingKey();
  return !!key && verifyToken((await cookies()).get(COOKIE)?.value, key);
}

/** Gọi ở đầu mọi trang và mọi thao tác quản trị */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/dang-nhap");
}

export async function login(password: string): Promise<string | null> {
  const key = signingKey();
  if (!key) return "Chưa đặt mật khẩu quản trị. Chạy lệnh npm run set-password rồi khởi động lại web.";
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  if (perIp.blocked(ip) || total.blocked("all")) return "Sai quá nhiều lần. Vui lòng thử lại sau 15 phút.";
  // Ghi nhận trước khi kiểm tra để nhiều yêu cầu gửi cùng lúc không vượt giới hạn.
  perIp.fail(ip);
  total.fail("all");
  if (!(await verifyPassword(password, process.env.ADMIN_PASSWORD_HASH!))) return "Mật khẩu không đúng.";
  perIp.reset(ip);
  (await cookies()).set(COOKIE, createToken(key), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_HOURS * 3600,
    secure: h.get("x-forwarded-proto")?.split(",")[0] === "https",
  });
  return null;
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}
