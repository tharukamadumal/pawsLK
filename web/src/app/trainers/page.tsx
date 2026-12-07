"use client";
import Link from "next/link";
import PageLogo from "@/components/PageLogo";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import TrainerCard from "@/components/TrainerCard";
import FilterBar from "@/components/FilterBar";
import { CardGridSkeleton, EmptyState } from "@/components/feedback";
import { Button } from "@/components/ui";
import { TRAINING_MODES, TRAINING_SPECIALTIES, Trainer } from "@/lib/data";
import { useApi } from "@/lib/useApi";

function Results() {
  const sp = useSearchParams();
  const f = { q: sp.get("q") ?? "", kind: sp.get("kind") ?? "", specialty: sp.get("specialty") ?? "", mode: sp.get("mode") ?? "" };
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const { data: list = [], loading, error } = useApi<Trainer[]>(`/trainers${qs ? `?${qs}` : ""}`);
  return (
    <>
      <FilterBar submitLabel="Filter" fields={[
        { kind: "search", name: "q", label: "City or name", placeholder: "City or name" },
        { kind: "select", name: "kind", label: "Trainer type", options: [{ value: "individual", label: "Individual trainers" }, { value: "company", label: "Training companies" }], anyLabel: "Individuals & companies" },
        { kind: "select", name: "specialty", label: "Programme", options: [...TRAINING_SPECIALTIES], anyLabel: "Any programme" },
        { kind: "select", name: "mode", label: "Session type", options: [...TRAINING_MODES], anyLabel: "Any session type" },
      ]} />
      {error && <p role="alert" className="py-8 text-center text-rose-600">{error}</p>}
      {loading ? <CardGridSkeleton label="Loading trainers…" /> : (
        <>
          <p className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{list.length} trainer{list.length !== 1 && "s"} found</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((t) => <TrainerCard key={t.id} t={t} />)}</div>
          {!list.length && !error && <EmptyState title="No trainers match" hint="Try a different city or clear a filter." action={<Button href="/trainers" variant="secondary">Clear filters</Button>} />}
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
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight text-navy md:text-3xl">Find a pet trainer</h1>
      <Suspense><Results /></Suspense>
    </div>
  );
}
