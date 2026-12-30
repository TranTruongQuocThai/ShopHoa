import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatVnd } from "@/lib/text";
import { AddToCart } from "./AddToCart";
import { ProductImage } from "./ProductImage";

export function Price({ product: p, large }: { product: Pick<Product, "price" | "salePrice">; large?: boolean }) {
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 tabular-nums ${large ? "text-2xl" : "text-base"}`}>
      {p.salePrice ? (
        <>
          <span className="sr-only">Giá giảm</span>
          <strong className="text-rose">{formatVnd(p.salePrice)}</strong>
          <span className="sr-only">giá gốc</span>
          <s className={`text-muted ${large ? "text-base" : "text-sm"}`}>{formatVnd(p.price)}</s>
        </>
      ) : <strong>{formatVnd(p.price)}</strong>}
    </p>
  );
}

export function ProductCard({ product: p }: { product: Product }) {
  return (
    <article className="flex flex-col">
      <Link href={`/san-pham/${p.slug}`} className="group block">
        <div className="relative overflow-hidden rounded-xl">
          <ProductImage product={p} />
          {p.salePrice && (
            <span className="absolute right-2 top-2 rounded bg-rose px-2 py-0.5 text-sm font-semibold text-white">
              −{Math.max(1, Math.round((1 - p.salePrice / p.price) * 100))}%
            </span>
          )}
        </div>
        <h3 className="mt-3 text-base leading-snug group-hover:text-leaf-600 group-hover:underline">{p.name}</h3>
        <p className="text-sm text-muted">Mã {p.code}{p.isSample && " (mẫu tạm)"}</p>
      </Link>
      <div className="mb-3 mt-1"><Price product={p} /></div>
      <div className="mt-auto"><AddToCart id={p.id} name={p.name} compact /></div>
    </article>
  );
}

export const ProductGrid = ({ products }: { products: Product[] }) => (
  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
    {products.map((p) => <ProductCard key={p.id} product={p} />)}
  </div>
);
