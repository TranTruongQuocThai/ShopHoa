// Đặt mật khẩu quản trị và ghi vào .env.local. Thêm --random để tạo mật khẩu ngẫu nhiên.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { hashPassword } from "../src/lib/session.ts";

let password: string;
if (process.argv.includes("--random")) {
  password = randomBytes(9).toString("base64url");
} else {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  password = (await rl.question("Mật khẩu quản trị mới (ít nhất 10 ký tự): ")).trim();
  rl.close();
}
if (password.length < 10) {
  console.error("Mật khẩu quá ngắn, chưa thay đổi gì.");
  process.exit(1);
}

const file = ".env.local";
let env = existsSync(file) ? readFileSync(file, "utf8") : "SITE_URL=http://localhost:3000\n";
const set = (key: string, value: string) => {
  env = env.split("\n").filter((l) => l && !l.startsWith(`${key}=`)).concat(`${key}=${value}`).join("\n") + "\n";
};
set("ADMIN_PASSWORD_HASH", await hashPassword(password));
if (!/^SESSION_SECRET=.{32,}$/m.test(env)) set("SESSION_SECRET", randomBytes(32).toString("hex"));
writeFileSync(file, env, { mode: 0o600 });
if (process.argv.includes("--random")) console.log(`Mật khẩu quản trị: ${password}`);
console.log("Đã lưu vào .env.local. Khởi động lại web để áp dụng.");
