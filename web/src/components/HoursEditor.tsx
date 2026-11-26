"use client";
import { OpeningHours } from "@/lib/data";
import { DAYS } from "@/lib/hours";
import { hasBadHours } from "@/lib/listing";
import { inputCls } from "./ui";

export default function HoursEditor({ value, onChange }: { value: OpeningHours; onChange: (h: OpeningHours) => void }) {
  return (
    <div>
      <p className="mb-1 text-sm font-medium text-gray-700">Opening hours</p>
      <ul className="space-y-1.5">
        {DAYS.map(({ key, label }) => {
          const h = value[key];
          return (
            <li key={key} className="flex flex-wrap items-center gap-2 text-sm">
              <label className="flex w-36 items-center gap-2">
                <input type="checkbox" checked={!!h} onChange={(e) => onChange({ ...value, [key]: e.target.checked ? { open: "09:00", close: "17:00" } : null })} aria-label={`${label} open`} />
                {label}
              </label>
              {h ? (
                <>
                  <input type="time" value={h.open} onChange={(e) => onChange({ ...value, [key]: { ...h, open: e.target.value } })} className={`${inputCls} w-32`} aria-label={`${label} opens`} />
                  <span>to</span>
                  <input type="time" value={h.close} onChange={(e) => onChange({ ...value, [key]: { ...h, close: e.target.value } })} className={`${inputCls} w-32`} aria-label={`${label} closes`} />
                </>
              ) : <span className="text-gray-400">Closed</span>}
            </li>
          );
        })}
      </ul>
      {hasBadHours(value) && <p role="alert" className="mt-1 text-sm text-red-600">Closing time must be after opening time.</p>}
    </div>
  );
}
