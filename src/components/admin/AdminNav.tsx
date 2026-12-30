"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", name: "Mẫu hoa", icon: "M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm0 0c-3-2-3-6.500 0-6.500s3 4.500 0 6.500Zm0 5c3 2 3 6.500 0 6.500s-3-4.500 0-6.500Zm-2.500-2.500c-2 3-6.500 3-6.500 0s4.500-3 6.500 0Zm5 0c2-3 6.500-3 6.500 0s-4.500 3-6.500 0Z" },
  { href: "/admin/danh-muc", name: "Danh mục", icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" },
  { href: "/admin/cua-hang", name: "Cửa hàng", icon: "M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Quản trị" className="max-lg:order-3 max-lg:-mx-1 max-lg:w-full">
      <ul className="flex gap-1 lg:block lg:space-y-1">
        {ITEMS.map((i) => {
          const on = i.href === "/admin" ? path === "/admin" || path.startsWith("/admin/hoa") : path.startsWith(i.href);
          return (
            <li key={i.href} className="max-lg:grow">
              <Link href={i.href} aria-current={on ? "page" : undefined}
                className="flex min-h-11 items-center justify-center gap-2.5 rounded-lg px-2.5 text-[0.95rem] text-leaf-100 transition-colors hover:bg-white/10 focus-visible:outline-white aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-leaf-900 lg:justify-start lg:px-3">
                <svg viewBox="0 0 24 24" className="size-5 shrink-0 max-sm:hidden" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round" aria-hidden="true"><path d={i.icon} /></svg>
                {i.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
