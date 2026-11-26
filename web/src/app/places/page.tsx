"use client";
import Link from "next/link";
import PageLogo from "@/components/PageLogo";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import PlaceCard from "@/components/PlaceCard";
import { inputCls } from "@/components/ui";
import { Place } from "@/lib/data";
import { openStatus } from "@/lib/hours";
import { useApi } from "@/lib/useApi";

function Results() {
  const sp = useSearchParams();
  const f = { q: sp.get("q") ?? "", kind: sp.get("kind") ?? "", offering: sp.get("offering") ?? "", appointment: sp.get("appointment") ?? "" };
  const openNow = sp.get("open") === "1";
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const { data, loading, error } = useApi<Place[]>(`/places${qs ? `?${qs}` : ""}`);
  const list = (data ?? []).filter((p) => !openNow || openStatus(p.openingHours, p.holidays)?.open);
  return (
    <>
      <form className="mb-6 grid gap-2.5 rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-soft ring-1 ring-inset ring-white backdrop-blur sm:grid-cols-5">
        <input name="q" defaultValue={f.q} placeholder="Name or city" className={inputCls} aria-label="Name or city" />
        <select name="kind" defaultValue={f.kind} className={inputCls} aria-label="Type">
          <option value="">Clinics & shops</option><option value="clinic">Animal clinics</option><option value="shop">Pet shops</option>
        </select>
        <input name="offering" defaultValue={f.offering} placeholder="Service or item, e.g. vaccination" className={inputCls} aria-label="Service or item" />
        <select name="appointment" defaultValue={f.appointment} className={inputCls} aria-label="Appointment">
          <option value="">Appointment or walk-in</option><option value="walk-in">Walk-in</option><option value="required">Appointment required</option>
        </select>
        <button className="rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-white/20 transition hover:-translate-y-0.5 hover:shadow-pop">Search</button>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-600 sm:col-span-5"><input type="checkbox" name="open" value="1" defaultChecked={openNow} className="accent-brand-600" /> Open now</label>
      </form>
      {error && <p className="py-8 text-center text-rose-600">{error}</p>}
      {loading ? <p className="py-16 text-center text-slate-500">Loading…</p> : (
        <>
          <p className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{list.length} place{list.length !== 1 && "s"} found</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
          {!list.length && !error && <p className="py-16 text-center text-slate-500">No places match. Try clearing a filter.</p>}
        </>
      )}
    </>
  );
}

export default function Places() {
  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <PageLogo />
        <Link href="/register?role=business" className="ml-auto shrink-0 text-sm font-semibold text-brand-700 hover:underline">Own a clinic or shop? List it →</Link>
      </div>
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-navy md:text-3xl">Animal clinics & pet shops 🏥🛍️</h1>
      <p className="mb-4 text-sm text-slate-500">Find vets, or shops for pet food, shampoo, belts, gifts and medicine. See photos, opening hours, contact details and location — no booking needed.</p>
      <Suspense><Results /></Suspense>
    </div>
  );
}
