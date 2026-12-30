"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MAX_QTY, addToCart } from "@/lib/cart";
import { QtyInput } from "./QtyInput";

export function AddToCart({ id, name, compact }: { id: number; name: string; compact?: boolean }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added || !compact) return;
    const t = setTimeout(() => setAdded(0), 2500);
    return () => clearTimeout(t);
  }, [added, compact]);
  const add = () => { addToCart(id, qty); setAdded((n) => n + 1); };

  if (compact) return (
    <button type="button" onClick={add} className="btn-line w-full px-2 text-sm">
      <span aria-live="polite">{added ? "Đã thêm" : "Thêm vào giỏ"}</span><span className="sr-only"> {name}</span>
    </button>
  );
  return (
    <div>
      <div className="flex items-center gap-3">
        <QtyInput value={qty} onChange={(n) => setQty(Math.max(1, Math.min(MAX_QTY, n)))} name={name} />
        <button type="button" onClick={add} className="btn-main min-h-12 grow">Thêm vào giỏ</button>
      </div>
      <p aria-live="polite" className="mt-3 min-h-6">
        {added > 0 && <>Đã thêm vào giỏ. <Link href="/gio-hang" className="font-semibold text-leaf-700 underline">Xem giỏ và đặt hoa</Link></>}
      </p>
    </div>
  );
}
