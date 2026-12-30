"use client";
import { useEffect, useRef, useState } from "react";

/** Ô chọn ảnh có xem trước. `children` là ảnh hiện tại. */
export function ImagePicker({ name, hint, removable, contain, children }: {
  name: string; hint: string; removable?: boolean; contain?: boolean; children?: React.ReactNode;
}) {
  const [picked, setPicked] = useState<{ url: string; name: string } | null>(null);
  const [remove, setRemove] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (picked) URL.revokeObjectURL(picked.url); }, [picked]);
  const clear = () => { if (input.current) input.current.value = ""; setPicked(null); };

  return (
    <div>
      <label className="group relative block overflow-hidden rounded-xl border border-line bg-leaf-50 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-leaf-600">
        <span className={`block aspect-square ${remove && !picked ? "opacity-30" : ""}`}>
          {picked
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={picked.url} alt="Ảnh vừa chọn" className={`size-full ${contain ? "object-contain" : "object-cover"}`} />
            : children ?? <span className="grid size-full place-items-center px-6 text-center text-muted">Chưa có ảnh</span>}
        </span>
        <span className="flex min-h-11 items-center justify-center border-t border-line bg-white px-3 font-semibold text-leaf-700 group-hover:bg-leaf-100">{picked || children ? "Chọn ảnh khác" : "Chọn ảnh"}</span>
        <input ref={input} type="file" name={name} accept="image/jpeg,image/png,image/webp" className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(e) => { const f = e.target.files?.[0]; setPicked(f ? { url: URL.createObjectURL(f), name: f.name } : null); if (f) setRemove(false); }} />
      </label>
      {picked ? (
        <p className="hint flex items-center justify-between gap-3"><span className="truncate">{picked.name}, chưa lưu</span><button type="button" onClick={clear} className="min-h-10 shrink-0 underline">Bỏ chọn</button></p>
      ) : <p className="hint">{hint}</p>}
      {removable && !picked && (
        <label className="mt-1 flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="removeImage" checked={remove} onChange={(e) => setRemove(e.target.checked)} className="size-5 accent-leaf-700" />Bỏ ảnh hiện tại khi lưu</label>
      )}
    </div>
  );
}
