import Link from "next/link";
import { SERVICES } from "@/lib/services";

/** The five main services as 2026 Bento-style cards. `compact` shrinks them for tight spaces. */
export default function ServiceTiles({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`grid gap-3.5 ${compact ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 md:grid-cols-5"}`}>
      {SERVICES.map((s) => (
        <li key={s.key} className={s.key === "shops" && !compact ? "col-span-2 md:col-span-1" : ""}>
          <Link href={s.href} aria-label={s.label}
            className={`frosted-surface spotlight-card group relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 text-center shadow-soft ring-1 ring-inset ring-white/85 backdrop-blur-md transition duration-200 ease-out hover:-translate-y-1 hover:border-brand-500/40 hover:bg-white/90 hover:shadow-pop ${compact ? "p-3.5" : "p-5"}`}>
            <span className={`grid place-items-center rounded-2xl shadow-2xs ring-1 ring-black/5 transition-transform duration-200 ease-out group-hover:scale-110 ${s.tint} ${compact ? "h-11 w-11 text-2xl" : "h-14 w-14 text-3xl"}`} aria-hidden>
              {s.iconSrc /* eslint-disable-next-line @next/next/no-img-element */ ? <img src={s.iconSrc} alt="" className={compact ? "h-8 w-8" : "h-10 w-10"} /> : s.icon}
            </span>
            <span className={`mt-3.5 font-extrabold tracking-tight text-navy ${compact ? "text-sm" : "text-base"}`}>{s.label}</span>
            {!compact && <span className="mt-1 text-xs leading-relaxed text-slate-500">{s.desc}</span>}
            {!compact && (
              <span className="mt-3.5 inline-flex items-center gap-1 rounded-full bg-brand-50/80 px-2.5 py-0.5 text-xs font-semibold text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
                Explore →
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
