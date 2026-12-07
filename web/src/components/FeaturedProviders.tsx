"use client";
import { Provider } from "@/lib/data";
import { useApi } from "@/lib/useApi";
import { CardGridSkeleton } from "./feedback";
import Carousel from "./Carousel";
import ProviderCard from "./ProviderCard";

/** Top-rated providers for the landing page in an interactive carousel. */
export default function FeaturedProviders({ limit = 3 }: { limit?: number }) {
  const { data, error, loading } = useApi<Provider[]>("/providers");
  if (loading) {
    return <CardGridSkeleton count={3} label="Loading providers…" />;
  }
  if (error) return <p className="text-sm text-rose-600">Couldn&apos;t load providers right now.</p>;
  const items = (data ?? []).slice(0, limit).map((p) => <ProviderCard key={p.id} p={p} />);
  return <Carousel label="Featured providers" items={items} />;
}
