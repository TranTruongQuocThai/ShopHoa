import type { Product } from "@/lib/types";
import { FlowerArt } from "./FlowerArt";

export function ProductImage({ product: p, eager, label = true }: {
  product: Pick<Product, "image" | "art" | "code" | "name">; eager?: boolean; label?: boolean;
}) {
  if (p.image) {
    // eslint-disable-next-line @next/next/no-img-element -- ảnh đã được thu nhỏ khi tải lên
    return <img src={`/uploads/${p.image}`} alt={p.name} loading={eager ? "eager" : "lazy"} className="aspect-square w-full object-cover" />;
  }
  return (
    <div className="relative">
      <FlowerArt art={p.art} seed={p.code} className="aspect-square w-full" />
      {label && <span className="absolute bottom-2 left-2 rounded bg-white/90 px-2 py-0.5 text-xs text-muted">Hình minh họa</span>}
    </div>
  );
}
