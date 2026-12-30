"use client";
import { useSyncExternalStore } from "react";

export type CartItem = { id: number; qty: number };
export const MAX_QTY = 99;
const KEY = "dalat-cart";
const EMPTY: CartItem[] = [];
let raw: string | null = null;
let cache: CartItem[] = EMPTY;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  let next: string | null = null;
  try { next = localStorage.getItem(KEY); } catch { return cache; }
  if (next === raw) return cache;
  raw = next;
  try {
    const list: unknown = JSON.parse(next ?? "[]");
    cache = Array.isArray(list)
      ? list.filter((i) => Number.isInteger(i?.id) && Number.isInteger(i?.qty) && i.qty > 0 && i.qty <= MAX_QTY)
      : EMPTY;
  } catch { cache = EMPTY; }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  const text = JSON.stringify(items);
  try { localStorage.setItem(KEY, text); raw = text; } catch { /* trình duyệt chặn lưu: giỏ chỉ còn trong trang này */ }
  listeners.forEach((l) => l());
}

export function addToCart(id: number, qty = 1) {
  const items = read();
  const old = items.find((i) => i.id === id);
  write(old ? items.map((i) => (i.id === id ? { id, qty: Math.min(MAX_QTY, i.qty + qty) } : i)) : [...items, { id, qty }]);
}
export function setQty(id: number, qty: number) {
  write(qty <= 0 ? read().filter((i) => i.id !== id) : read().map((i) => (i.id === id ? { id, qty: Math.min(MAX_QTY, qty) } : i)));
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => { listeners.delete(fn); window.removeEventListener("storage", fn); };
}
export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
