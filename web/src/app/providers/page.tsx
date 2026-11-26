"use client";
import PageLogo from "@/components/PageLogo";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import ProviderCard from "@/components/ProviderCard";
import { inputCls } from "@/components/ui";
import { Provider } from "@/lib/data";
import { useApi } from "@/lib/useApi";

function Results() {
  const sp = useSearchParams();
  const q = sp.get("q") ?? "", type = sp.get("type") ?? "", species = sp.get("species") ?? "";
  const qs = new URLSearchParams(Object.entries({ q, type, species }).filter(([, v]) => v)).toString();
  const { data: list = [], loading, error } = useApi<Provider[]>(`/providers${qs ? `?${qs}` : ""}`);
  return (
    <>
      <form className="mb-6 grid gap-2.5 rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-soft ring-1 ring-inset ring-white backdrop-blur sm:grid-cols-4">
        <input name="q" defaultValue={q} placeholder="City or name" className={inputCls} />
        <select name="type" defaultValue={type} className={inputCls}>
          <option value="">All services</option>
          {["Boarding", "Daycare", "Pet home", "Caregiver"].map((t) => <option key={t}>{t}</option>)}
        </select>
        <select name="species" defaultValue={species} className={inputCls}>
          <option value="">Any pet</option>
          {["Dogs", "Cats", "Rabbits"].map((t) => <option key={t}>{t}</option>)}
        </select>
        <button className="rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-white/20 transition hover:-translate-y-0.5 hover:shadow-pop">Filter</button>
      </form>
      {error && <p className="py-8 text-center text-rose-600">{error}</p>}
      {loading ? <p className="py-16 text-center text-slate-500">Loading…</p> : (
        <>
          <p className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{list.length} provider{list.length !== 1 && "s"} found</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProviderCard key={p.id} p={p} />)}</div>
          {!list.length && !error && <p className="py-16 text-center text-slate-500">No providers match. Try clearing a filter.</p>}
        </>
      )}
    </>
  );
}

export default function Search() {
  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="mb-6"><PageLogo /></div>
      <Suspense><Results /></Suspense>
    </div>
  );
}
