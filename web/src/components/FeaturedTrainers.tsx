"use client";
import { Trainer } from "@/lib/data";
import { useApi } from "@/lib/useApi";
import { CardGridSkeleton } from "./feedback";
import Carousel from "./Carousel";
import TrainerCard from "./TrainerCard";

/** Top-rated trainers for the landing page in an interactive carousel. */
export default function FeaturedTrainers({ limit = 3 }: { limit?: number }) {
  const { data, error, loading } = useApi<Trainer[]>("/trainers");
  if (loading) {
    return <CardGridSkeleton count={3} label="Loading trainers…" />;
  }
  if (error) return <p className="text-sm text-rose-600">Couldn&apos;t load trainers right now.</p>;
  const items = (data ?? []).slice(0, limit).map((t) => <TrainerCard key={t.id} t={t} />);
  return <Carousel label="Featured trainers" items={items} />;
}
