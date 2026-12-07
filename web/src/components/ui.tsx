"use client";
import { Check, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Spinner } from "./feedback";

export function Logo({ href = "/", full = false }: { href?: string; full?: boolean }) {
  if (full) {
    return <Link href={href} className="shrink-0"><Image src="/logo.png" alt="WatchMyPaws" width={1194} height={777} priority className="h-28 w-auto" /></Link>;
  }
  return (
    <Link href={href} className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xl font-extrabold tracking-tight text-navy transition duration-200 ease-out">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-50 via-surface to-accent-100/60 p-1 shadow-2xs ring-1 ring-brand-500/20 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-[-3deg]">
        <Image src="/logo-mark.png" alt="" width={32} height={32} className="h-8 w-8 object-contain" />
      </span>
      <span>WatchMy<span className="text-brand-600">Paws</span></span>
    </Link>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-soft transition duration-200 hover:border-brand-500/40 hover:shadow-pop motion-reduce:transition-none ${className}`}>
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

type ButtonProps = { children: React.ReactNode; href?: string; variant?: "primary" | "secondary" | "danger"; loading?: boolean; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ children, href, variant = "primary", loading = false, className = "", disabled, ...rest }: ButtonProps) {
  const base = "inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold tracking-tight transition duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100";
  const v = {
    primary: "bg-brand-gradient text-white shadow-sm hover:shadow-pop hover:brightness-105",
    secondary: "border border-slate-200 bg-surface text-navy shadow-2xs hover:border-brand-500/40 hover:bg-brand-50 hover:text-brand-700",
    danger: "bg-rose-600 text-white shadow-sm hover:bg-rose-700",
  }[variant];
  const cls = `${base} ${v} ${className}`;
  return href
    ? <Link href={href} className={cls}>{children}</Link>
    : <button className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>{loading && <Spinner />}{children}</button>;
}

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="h-3.5 w-3.5 fill-accent-500 text-accent-500" aria-hidden="true" /> <b className="font-semibold text-navy">{rating.toFixed(1)}</b>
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

export const inputCls = "w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-sm text-navy shadow-2xs outline-none transition duration-150 placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 inline-block font-semibold tracking-tight text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export function Input({ className = "", ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${inputCls} ${className}`} {...rest} />;
}

export function Select({ className = "", children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${inputCls} ${className}`} {...rest}>{children}</select>;
}

export function Textarea({ className = "", ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${inputCls} ${className}`} {...rest} />;
}

/** Tiny inline trend line; values are scaled to the box. */
export function Sparkline({ values, className = "h-8 w-20" }: { values: number[]; className?: string }) {
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => `${values.length > 1 ? (i / (values.length - 1)) * 100 : 50},${28 - (v / max) * 24}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={className} aria-hidden="true">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function StatCard({ label, value, hint, spark }: { label: string; value: number | string; hint?: string; spark?: number[] }) {
  return (
    <Card className="border-t-4 border-t-brand-500">
      <div className="flex items-start justify-between gap-2">
        <p className="text-3xl font-extrabold text-navy">{value}</p>
        {spark && spark.length > 1 && <Sparkline values={spark} className="h-8 w-20 text-brand-500" />}
      </div>
      <p className="text-sm text-slate-600">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}

/** Progress shown above a form: each step lights up once its part is filled in. */
export function Stepper({ steps, label }: { steps: { label: string; done: boolean }[]; label: string }) {
  return (
    <ol aria-label={label} className="flex items-center gap-2 text-xs font-semibold">
      {steps.map((s, i) => (
        <li key={s.label} className="flex flex-1 items-center gap-1.5" aria-current={!s.done && steps.slice(0, i).every((p) => p.done) ? "step" : undefined}>
          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-xs ${s.done ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"}`}>
            {s.done ? <Check className="h-3 w-3" aria-hidden="true" /> : i + 1}
          </span>
          <span className={s.done ? "text-navy" : "text-slate-500"}>{s.label}<span className="sr-only">{s.done ? " (done)" : ""}</span></span>
        </li>
      ))}
    </ol>
  );
}
