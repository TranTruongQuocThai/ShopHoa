"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";

export function CartLink() {
  const count = useCart().reduce((s, i) => s + i.qty, 0);
  return (
    <Link href="/gio-hang" className="btn-main shrink-0 px-4">
      Giỏ hoa <span className="rounded bg-white px-1.5 text-sm tabular-nums text-leaf-900">{count}</span>
    </Link>
  );
}
