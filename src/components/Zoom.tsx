"use client";
import { useRef } from "react";

/** Ảnh có nút phóng to. Bấm ra ngoài, nút Đóng hoặc phím Esc để thoát. */
export function Zoom({ name, children, large }: { name: string; children: React.ReactNode; large: React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => box.current?.showModal()} aria-label={`Phóng to ảnh ${name}`} className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl">
        {children}
        <span className="absolute bottom-4 left-4 grid size-12 place-items-center rounded-full bg-white shadow-md transition-colors group-hover:bg-leaf-100">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" /></svg>
        </span>
      </button>
      <dialog ref={box} aria-label={`Ảnh ${name}`} onClick={(e) => { if (e.target === box.current) box.current.close(); }} className="m-auto w-[min(94vw,86dvh)] overflow-hidden rounded-xl bg-white backdrop:bg-black/75">
        {large}
        <button type="button" onClick={() => box.current?.close()} className="btn-line absolute right-3 top-3">Đóng</button>
      </dialog>
    </>
  );
}
