"use client";
export function QtyInput({ value, onChange, name }: { value: number; onChange: (n: number) => void; name: string }) {
  const b = "grid size-11 place-items-center text-xl hover:bg-leaf-50 disabled:opacity-40";
  return (
    <div role="group" aria-label={`Số lượng ${name}`} className="inline-flex items-center overflow-hidden rounded-lg border border-[#8b997e] bg-white">
      <button type="button" className={b} aria-label="Bớt một" disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <span className="w-9 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={b} aria-label="Thêm một" disabled={value >= 99} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
