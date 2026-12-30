import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export const SESSION_HOURS = 24 * 7;

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((ok, fail) => scrypt(password.normalize("NFC"), salt, 64, (e, k) => (e ? fail(e) : ok(k))));

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const m = /^([0-9a-f]{32}):([0-9a-f]{128})$/.exec(stored);
  if (!m) return false;
  return timingSafeEqual(await derive(password, Buffer.from(m[1], "hex")), Buffer.from(m[2], "hex"));
}

const sign = (payload: string, key: string) => createHmac("sha256", key).update(payload).digest("base64url");

export function createToken(key: string, now = Date.now()): string {
  const payload = `${now + SESSION_HOURS * 3600_000}.${randomBytes(8).toString("hex")}`;
  return `${payload}.${sign(payload, key)}`;
}

export function verifyToken(token: string | undefined, key: string, now = Date.now()): boolean {
  const m = /^((\d+)\.[0-9a-f]{16})\.([\w-]{43})$/.exec(token ?? "");
  if (!m) return false;
  return timingSafeEqual(Buffer.from(sign(m[1], key)), Buffer.from(m[3])) && Number(m[2]) > now;
}

/** Giới hạn số lần đăng nhập sai trong một khoảng thời gian */
export class AttemptLimiter {
  private hits = new Map<string, number[]>();
  private max: number;
  private windowMs: number;
  constructor(max: number, windowMs: number) {
    this.max = max;
    this.windowMs = windowMs;
  }
  private recent(key: string, now: number) {
    const list = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (list.length) this.hits.set(key, list);
    else this.hits.delete(key);
    return list;
  }
  blocked(key: string, now = Date.now()) {
    return this.recent(key, now).length >= this.max;
  }
  fail(key: string, now = Date.now()) {
    if (this.hits.size > 5000) this.hits.clear();
    this.hits.set(key, [...this.recent(key, now), now]);
  }
  reset(key: string) {
    this.hits.delete(key);
  }
}
