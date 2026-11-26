"use client";
import { Holiday } from "@/lib/data";
import { Button, inputCls } from "./ui";

export default function HolidaysEditor({ value, onChange }: { value: Holiday[]; onChange: (h: Holiday[]) => void }) {
  const set = (i: number, patch: Partial<Holiday>) => onChange(value.map((h, n) => (n === i ? { ...h, ...patch } : h)));
  return (
    <div>
      <p className="mb-1 text-sm font-medium text-gray-700">Holidays (closed on these dates)</p>
      <ul className="space-y-1.5">
        {value.map((h, i) => (
          <li key={i} className="flex flex-wrap items-center gap-2">
            <input type="date" value={h.date} onChange={(e) => set(i, { date: e.target.value })} className={`${inputCls} w-40`} aria-label={`Holiday ${i + 1} date`} />
            <input value={h.label} onChange={(e) => set(i, { label: e.target.value })} placeholder="e.g. Poya day" className={`${inputCls} w-48`} aria-label={`Holiday ${i + 1} name`} />
            <button type="button" onClick={() => onChange(value.filter((_, n) => n !== i))} aria-label={`Remove holiday ${i + 1}`} className="text-sm text-red-600 hover:underline">Remove</button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="secondary" className="mt-2" onClick={() => onChange([...value, { date: "", label: "" }])}>+ Add holiday</Button>
    </div>
  );
}
