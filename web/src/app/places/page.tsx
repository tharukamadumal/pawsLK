"use client";
import Link from "next/link";
import PageLogo from "@/components/PageLogo";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import PlaceCard from "@/components/PlaceCard";
import FilterBar from "@/components/FilterBar";
import { CardGridSkeleton, EmptyState } from "@/components/feedback";
import { Button } from "@/components/ui";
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
      <FilterBar submitLabel="Search" fields={[
        { kind: "search", name: "q", label: "Name or city", placeholder: "Name or city" },
        { kind: "select", name: "kind", label: "Type", options: [{ value: "clinic", label: "Animal clinics" }, { value: "shop", label: "Pet shops" }], anyLabel: "Clinics & shops" },
        { kind: "select", name: "appointment", label: "Appointment", options: [{ value: "walk-in", label: "Walk-in" }, { value: "required", label: "Appointment required" }], anyLabel: "Appointment or walk-in" },
        { kind: "search", name: "offering", label: "Service or item", placeholder: "Service or item, e.g. vaccination" },
        { kind: "toggle", name: "open", label: "Open now" },
      ]} />
      {error && <p role="alert" className="py-8 text-center text-rose-600">{error}</p>}
      {loading ? <CardGridSkeleton label="Loading places…" /> : (
        <>
          <p className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{list.length} place{list.length !== 1 && "s"} found</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
          {!list.length && !error && <EmptyState title="No places match" hint="Try a different area or clear a filter." action={<Button href="/places" variant="secondary">Clear filters</Button>} />}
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
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-navy md:text-3xl">Animal clinics & pet shops</h1>
      <p className="mb-4 text-sm text-slate-500">Find vets, or shops for pet food, shampoo, belts, gifts and medicine. See photos, opening hours, contact details and location — no booking needed.</p>
      <Suspense><Results /></Suspense>
    </div>
  );
}
