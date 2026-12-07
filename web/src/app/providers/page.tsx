"use client";
import PageLogo from "@/components/PageLogo";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import FilterBar from "@/components/FilterBar";
import ProviderCard from "@/components/ProviderCard";
import { CardGridSkeleton, EmptyState } from "@/components/feedback";
import { Button } from "@/components/ui";
import { Provider } from "@/lib/data";
import { useApi } from "@/lib/useApi";

const TYPES = ["Boarding", "Daycare", "Pet home", "Caregiver"];

function Results() {
  const sp = useSearchParams();
  const q = sp.get("q") ?? "", type = sp.get("type") ?? "", species = sp.get("species") ?? "";
  const qs = new URLSearchParams(Object.entries({ q, type, species }).filter(([, v]) => v)).toString();
  const { data: list = [], loading, error } = useApi<Provider[]>(`/providers${qs ? `?${qs}` : ""}`);
  return (
    <>
      <FilterBar submitLabel="Filter" fields={[
        { kind: "search", name: "q", label: "City or name", placeholder: "City or name" },
        { kind: "select", name: "species", label: "Pet", options: ["Dogs", "Cats", "Rabbits"], anyLabel: "Any pet" },
        { kind: "chips", name: "type", label: "Service", options: TYPES, anyLabel: "All services" },
      ]} />
      {error && <p role="alert" className="py-8 text-center text-rose-600">{error}</p>}
      {loading ? <CardGridSkeleton label="Loading providers…" /> : (
        <>
          <p className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{list.length} provider{list.length !== 1 && "s"} found</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProviderCard key={p.id} p={p} />)}</div>
          {!list.length && !error && <EmptyState title="No providers match" hint="Try a different city or clear a filter." action={<Button href="/providers" variant="secondary">Clear filters</Button>} />}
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
