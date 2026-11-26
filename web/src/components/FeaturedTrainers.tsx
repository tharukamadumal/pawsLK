"use client";
import { Trainer } from "@/lib/data";
import { useApi } from "@/lib/useApi";
import Carousel from "./Carousel";
import TrainerCard from "./TrainerCard";

/** Top-rated trainers for the landing page in an interactive carousel. */
export default function FeaturedTrainers({ limit = 3 }: { limit?: number }) {
  const { data, error, loading } = useApi<Trainer[]>("/trainers");
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <span className="sr-only">Loading trainers…</span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-60 animate-pulse rounded-2xl border border-slate-200/80 bg-white/80 p-5">
            <div className="mb-3 h-28 rounded-xl bg-slate-200/70" />
            <div className="h-4 w-2/3 rounded bg-slate-200/70" />
          </div>
        ))}
      </div>
    );
  }
  if (error) return <p className="text-sm text-rose-600">Couldn&apos;t load trainers right now.</p>;
  const items = (data ?? []).slice(0, limit).map((t) => <TrainerCard key={t.id} t={t} />);
  return <Carousel label="Featured trainers" items={items} />;
}
