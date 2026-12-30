"use client";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/admin/actions";

/** Form giữ nguyên nội dung đã nhập khi máy chủ báo lỗi. `sticky`: thanh lưu luôn hiện ở cuối màn hình. */
export function ActionForm({ action, submit, submitClass = "btn-main", confirm: question, sticky, extra, children, className }: {
  action: (s: FormState, f: FormData) => Promise<FormState>; submit: string; submitClass?: string; confirm?: string;
  sticky?: boolean; extra?: React.ReactNode; children?: React.ReactNode; className?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form className={className} onSubmit={(e) => {
      e.preventDefault();
      if (question && !window.confirm(question)) return;
      const data = new FormData(e.currentTarget);
      startTransition(() => run(data));
    }}>
      {children}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${sticky ? "sticky bottom-0 z-10 -mx-4 border-t border-line bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10" : ""}`}>
        <button disabled={pending} className={submitClass}>{pending ? "Đang lưu…" : submit}</button>
        {extra}
        <p aria-live="polite" className={`font-medium ${state.error ? "text-rose" : "text-leaf-700"}`}>{!pending && (state.error || state.ok)}</p>
      </div>
    </form>
  );
}

export function ConfirmButton({ question, className, children }: { question: string; className: string; children: React.ReactNode }) {
  return <button className={className} onClick={(e) => { if (!window.confirm(question)) e.preventDefault(); }}>{children}</button>;
}
