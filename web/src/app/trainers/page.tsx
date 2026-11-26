"use client";
import Link from "next/link";
import PageLogo from "@/components/PageLogo";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import TrainerCard from "@/components/TrainerCard";
import { inputCls } from "@/components/ui";
import { TRAINING_MODES, TRAINING_SPECIALTIES, Trainer } from "@/lib/data";
import { useApi } from "@/lib/useApi";

function Results() {
  const sp = useSearchParams();
  const f = { q: sp.get("q") ?? "", kind: sp.get("kind") ?? "", specialty: sp.get("specialty") ?? "", mode: sp.get("mode") ?? "" };
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const { data: list = [], loading, error } = useApi<Trainer[]>(`/trainers${qs ? `?${qs}` : ""}`);
  return (
    <>
      <form className="mb-6 grid gap-2.5 rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-soft ring-1 ring-inset ring-white backdrop-blur sm:grid-cols-5">
        <input name="q" defaultValue={f.q} placeholder="City or name" className={inputCls} />
        <select name="kind" defaultValue={f.kind} className={inputCls} aria-label="Trainer type">
          <option value="">Individuals & companies</option>
          <option value="individual">Individual trainers</option>
          <option value="company">Training companies</option>
        </select>
        <select name="specialty" defaultValue={f.specialty} className={inputCls} aria-label="Programme">
          <option value="">Any programme</option>
          {TRAINING_SPECIALTIES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select name="mode" defaultValue={f.mode} className={inputCls} aria-label="Session type">
          <option value="">Any session type</option>
          {TRAINING_MODES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button className="rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-white/20 transition hover:-translate-y-0.5 hover:shadow-pop">Filter</button>
      </form>
      {error && <p className="py-8 text-center text-rose-600">{error}</p>}
      {loading ? <p className="py-16 text-center text-slate-500">Loading…</p> : (
        <>
          <p className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{list.length} trainer{list.length !== 1 && "s"} found</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((t) => <TrainerCard key={t.id} t={t} />)}</div>
          {!list.length && !error && <p className="py-16 text-center text-slate-500">No trainers match. Try clearing a filter.</p>}
        </>
      )}
    </>
  );
}

export default function TrainerSearch() {
  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <PageLogo />
        <Link href="/register?role=trainer" className="ml-auto shrink-0 text-sm font-semibold text-brand-700 hover:underline">Are you a trainer? Join →</Link>
      </div>
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight text-navy md:text-3xl">Find a pet trainer 🎓</h1>
      <Suspense><Results /></Suspense>
    </div>
  );
}
