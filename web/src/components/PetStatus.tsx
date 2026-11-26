import Link from "next/link";
import { Booking, CareLog, logIcon } from "@/lib/data";
import { fmtRange, fmtTime } from "@/lib/format";

const STAGES = [
  ["requested", "Requested"], ["confirmed", "Confirmed"], ["checked_in", "In care"], ["completed", "Done"],
] as const;

/** Prominent 2026 Live Activity pet-status card: where the pet is, how far along the stay is, and the latest care update. */
export default function PetStatus({ b, latest, href }: { b: Booking; latest?: CareLog; href?: string }) {
  const stage = STAGES.findIndex(([k]) => k === b.status);
  const live = b.status === "checked_in";
  return (
    <div className={`overflow-hidden rounded-2xl border shadow-soft ring-1 ring-inset ring-white/80 transition duration-200 ${live ? "border-emerald-300/80 bg-gradient-to-br from-emerald-50/90 via-white to-brand-50/40" : "border-slate-200/80 bg-white/95"}`}>
      <div className="flex flex-wrap items-center gap-3.5 p-4 md:p-5">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-3xl shadow-sm ring-1 ring-slate-200/70">{b.pet?.emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-extrabold tracking-tight text-navy">{b.pet?.name} <span className="font-medium text-slate-500">at {b.provider?.name}</span></p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">{b.service} · {fmtRange(b.fromDate, b.toDate)}</p>
        </div>
        {live && <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold tracking-wide text-white shadow-sm ring-1 ring-inset ring-white/20"><span className="live-dot" />LIVE</span>}
        {href && <Link href={href} className="rounded-full bg-brand-gradient px-4 py-1.5 text-xs font-bold text-white shadow-sm ring-1 ring-inset ring-white/20 transition hover:-translate-y-0.5 hover:shadow-pop">{live ? "View live updates" : "Track"}</Link>}
      </div>
      {stage >= 0 && (
        <ol className="flex items-start px-4 pb-4 md:px-5" aria-label="Pet status">
          {STAGES.map(([k, label], i) => (
            <li key={k} className="flex flex-1 flex-col items-center text-center text-[11px]" aria-current={i === stage ? "step" : undefined}>
              <span className="flex w-full items-center">
                <span className={`h-1 flex-1 rounded-full ${i === 0 ? "opacity-0" : i <= stage ? "bg-brand-600" : "bg-slate-200"}`} />
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold transition ${i <= stage ? "bg-brand-600 text-white shadow-2xs" : "bg-slate-200 text-slate-500"} ${i === stage && live ? "ring-4 ring-emerald-200" : ""}`}>{i < stage ? "✓" : i + 1}</span>
                <span className={`h-1 flex-1 rounded-full ${i === STAGES.length - 1 ? "opacity-0" : i < stage ? "bg-brand-600" : "bg-slate-200"}`} />
              </span>
              <span className={`mt-1.5 ${i === stage ? "font-bold text-brand-700" : "font-medium text-slate-500"}`}>{label}</span>
            </li>
          ))}
        </ol>
      )}
      {live && (
        <p className="border-t border-emerald-200/60 bg-emerald-50/75 px-4 py-2.5 text-sm md:px-5">
          {latest ? <><span aria-hidden>{logIcon[latest.type]}</span> <b className="text-navy">{latest.text || `${latest.type} logged.`}</b> <span className="text-slate-400">· {fmtTime(latest.occurredAt)}</span></> : <span className="text-slate-500">No updates yet today.</span>}
        </p>
      )}
    </div>
  );
}
