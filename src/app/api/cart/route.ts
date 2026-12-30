import { finalPrice } from "@/lib/catalog";
import { listProducts } from "@/lib/db";

/** Trả giá hiện tại của các mẫu trong giỏ. Mẫu đã ẩn hoặc xóa sẽ không có trong kết quả. */
export function GET(req: Request) {
  const ids = new Set((new URL(req.url).searchParams.get("ids") ?? "").split(",").slice(0, 100).map(Number));
  const items = listProducts().filter((p) => ids.has(p.id)).map((p) => ({
    id: p.id, slug: p.slug, code: p.code, name: p.name, image: p.image, art: p.art, unitPrice: finalPrice(p),
  }));
  return Response.json(items, { headers: { "Cache-Control": "no-store" } });
}
