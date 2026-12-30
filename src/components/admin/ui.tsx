export const PageHead = ({ title, note, children }: { title: string; note?: React.ReactNode; children?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
    <div><h1 className="text-2xl sm:text-3xl">{title}</h1>{note && <p className="mt-1 max-w-[65ch] text-muted">{note}</p>}</div>
    {children}
  </div>
);

export const Panel = ({ title, note, children, className = "" }: { title?: string; note?: string; children: React.ReactNode; className?: string }) => (
  <section className={`rounded-xl border border-line bg-white p-4 sm:p-6 ${className}`}>
    {title && <h2 className="text-lg">{title}</h2>}
    {note && <p className="mt-0.5 text-sm text-muted">{note}</p>}
    <div className={title ? "mt-4" : ""}>{children}</div>
  </section>
);

/** Công tắc bật tắt, vẫn là ô checkbox bình thường trong form */
export const Switch = ({ name, on, title, note }: { name: string; on?: boolean; title: string; note?: string }) => (
  <label className="flex items-start justify-between gap-4 py-3">
    <span><span className="block font-semibold">{title}</span>{note && <span className="block text-sm text-muted">{note}</span>}</span>
    <input type="checkbox" role="switch" name={name} defaultChecked={on} className="switch" />
  </label>
);
