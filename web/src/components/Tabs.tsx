"use client";

export type TabItem = { key: string; label: string; count?: number };

/** Pill tabs; the parent owns the selected key. */
export default function Tabs({ items, value, onChange, label }: { items: TabItem[]; value: string; onChange: (key: string) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
      {items.map((t) => (
        <button key={t.key} role="tab" type="button" aria-selected={t.key === value} onClick={() => onChange(t.key)}
          className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${t.key === value ? "bg-surface text-brand-700 shadow-sm" : "text-slate-600 hover:text-navy"}`}>
          {t.label}{t.count !== undefined && <span className="ml-1.5 text-xs text-slate-500">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
