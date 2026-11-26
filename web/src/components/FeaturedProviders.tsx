"use client";
import { Provider } from "@/lib/data";
import { useApi } from "@/lib/useApi";
import Carousel from "./Carousel";
import ProviderCard from "./ProviderCard";

/** Top-rated providers for the landing page in an interactive carousel. */
export default function FeaturedProviders({ limit = 3 }: { limit?: number }) {
  const { data, error, loading } = useApi<Provider[]>("/providers");
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <span className="sr-only">Loading providers…</span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-2xl border border-slate-200/80 bg-white/80 p-5">
            <div className="mb-3 h-36 rounded-xl bg-slate-200/70" />
            <div className="h-4 w-2/3 rounded bg-slate-200/70" />
          </div>
        ))}
      </div>
    );
  }
  if (error) return <p className="text-sm text-rose-600">Couldn&apos;t load providers right now.</p>;
  const items = (data ?? []).slice(0, limit).map((p) => <ProviderCard key={p.id} p={p} />);
  return <Carousel label="Featured providers" items={items} />;
}
