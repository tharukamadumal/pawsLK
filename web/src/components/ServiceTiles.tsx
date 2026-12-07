import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SERVICES } from "@/lib/services";
import { Icon } from "./icons";

/** The five main services as icon cards. `compact` shrinks them for tight spaces. */
export default function ServiceTiles({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`grid gap-3.5 ${compact ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 md:grid-cols-5"}`}>
      {SERVICES.map((s) => (
        <li key={s.key} className={s.key === "shops" && !compact ? "col-span-2 md:col-span-1" : ""}>
          <Link href={s.href} aria-label={s.label}
            className={`group flex h-full flex-col items-center rounded-2xl border border-slate-200/80 bg-surface text-center shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-pop motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${compact ? "p-3.5" : "p-5"}`}>
            <span className={`grid place-items-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${s.tint} ${compact ? "h-11 w-11" : "h-14 w-14"}`}>
              <Icon name={s.icon} className={compact ? "h-5 w-5" : "h-7 w-7"} />
            </span>
            <span className={`mt-3.5 font-extrabold tracking-tight text-navy ${compact ? "text-sm" : "text-base"}`}>{s.label}</span>
            {!compact && <span className="mt-1 text-xs leading-relaxed text-slate-500">{s.desc}</span>}
            {!compact && (
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
