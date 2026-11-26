"use client";
import Link from "next/link";

export function Logo({ href = "/", full = false }: { href?: string; full?: boolean }) {
  if (full) {
    // eslint-disable-next-line @next/next/no-img-element
    return <Link href={href} className="shrink-0"><img src="/logo.png" alt="WatchMyPaws" className="h-28 w-auto" /></Link>;
  }
  return (
    <Link href={href} className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xl font-extrabold tracking-tight text-navy transition duration-200 ease-out">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-50 via-white to-accent-100/60 p-1 shadow-2xs ring-1 ring-brand-500/20 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-[-3deg]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-mark.png" alt="" className="h-8 w-8 object-contain" />
      </span>
      <span>WatchMy<span className="text-brand-600">Paws</span></span>
    </Link>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };
  return (
    <div
      onMouseMove={onMove}
      className={`spotlight-card frosted-surface rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-soft ring-1 ring-inset ring-white/85 backdrop-blur-md transition-[transform,opacity,border-color,box-shadow] duration-300 ease-out will-change-transform hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-pop motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
    >
      {children}
    </div>
  );
}

const tones = {
  green: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-500/25",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-500/25",
  red: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-500/25",
  blue: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-500/25",
  gray: "bg-slate-100/90 text-slate-600 ring-1 ring-inset ring-slate-400/20",
};
export function Badge({ children, tone = "gray" }: { children: React.ReactNode; tone?: keyof typeof tones }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight ${tones[tone]}`}>{children}</span>;
}

export function statusTone(s: string): keyof typeof tones {
  return ({ requested: "amber", confirmed: "blue", checked_in: "green", completed: "gray", declined: "red", cancelled: "red" } as const)[s as "requested"] ?? "gray";
}

export function Button({ children, href, variant = "primary", className = "", ...rest }:
  { children: React.ReactNode; href?: string; variant?: "primary" | "secondary" | "danger"; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = "btn-sheen relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-xl px-5 py-2.5 text-sm font-semibold tracking-tight transition-[transform,opacity,box-shadow,background-color,border-color,color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100";
  const v = {
    primary: "bg-brand-gradient text-white shadow-md ring-1 ring-inset ring-white/20 hover:shadow-pop hover:brightness-105",
    secondary: "border border-slate-200/90 bg-white/90 text-navy shadow-2xs ring-1 ring-inset ring-white hover:border-brand-500/30 hover:bg-brand-50/60 hover:text-brand-700",
    danger: "bg-rose-600 text-white shadow-sm ring-1 ring-inset ring-white/20 hover:bg-rose-700",
  }[variant];
  const cls = `${base} ${v} ${className}`;
  return href ? <Link href={href} className={cls}>{children}</Link> : <button className={cls} {...rest}>{children}</button>;
}

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <span className="text-accent-500">★</span> <b className="font-semibold text-navy">{rating.toFixed(1)}</b>
      {reviews !== undefined && <span className="text-slate-500"> ({reviews})</span>}
    </span>
  );
}

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export const inputCls = "input-interactive w-full rounded-xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 text-sm text-navy shadow-2xs outline-none transition-[transform,opacity,border-color,box-shadow,background-color] duration-200 ease-out placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field-group group/field relative block text-sm">
      <span className="field-label mb-1.5 inline-block origin-left font-semibold tracking-tight text-slate-700 transition-[transform,opacity,color] duration-200 ease-out will-change-transform group-focus-within/field:-translate-y-0.5 group-focus-within/field:scale-[0.98] group-focus-within/field:text-brand-600 motion-reduce:transition-none motion-reduce:group-focus-within/field:translate-y-0 motion-reduce:group-focus-within/field:scale-100">{label}</span>
      <span className="field-control relative block">{children}</span>
    </label>
  );
}
