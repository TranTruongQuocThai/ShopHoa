/** Bỏ dấu, viết thường: "Hoa Đỏ" -> "hoa do" */
export function fold(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().trim();
}

export function slugify(s: string): string {
  return fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "hoa";
}

export function formatVnd(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " ₫";
}

/** "450.000 ₫" -> 450000; rỗng hoặc sai -> null */
export function parseVnd(s: string): number | null {
  const cleaned = s.replace(/[.,\s₫đ]/g, "");
  return /^\d{1,10}$/.test(cleaned) ? Number(cleaned) : null;
}

export const digits = (s: string) => s.replace(/\D/g, "");
export const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

export function zaloUrl(zalo: string): string | null {
  const d = digits(zalo);
  return d.length >= 8 ? `https://zalo.me/${d}` : null;
}
export function telUrl(phone: string): string | null {
  const d = digits(phone);
  return d.length >= 8 ? `tel:${d}` : null;
}
/** Số Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx */
export const isVnPhone = (s: string) => /^(0|84)\d{9}$/.test(digits(s));
