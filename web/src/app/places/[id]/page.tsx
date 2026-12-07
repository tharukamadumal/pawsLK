"use client";
import { PageSkeleton } from "@/components/feedback";
import PageLogo from "@/components/PageLogo";
import { use } from "react";
import ListingInfo from "@/components/ListingInfo";
import { Badge, Card } from "@/components/ui";
import { Place, offeringsLabel, placeKindLabel } from "@/lib/data";
import { useApi } from "@/lib/useApi";

export default function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: p, loading, error } = useApi<Place>(`/places/${id}`);
  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-6"><PageLogo /></div>
      {loading && <PageSkeleton />}
      {error && <p className="py-16 text-center text-gray-500">Place not found.</p>}
      {p && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{p.name}</h1>
                <Badge tone="green">✓ Verified</Badge>
                <Badge tone="blue">{placeKindLabel[p.kind]}</Badge>
              </div>
              <p className="mt-1 text-sm text-gray-500">{p.city}</p>
            </div>
            <ListingInfo name={p.name} d={p} />
          </div>
          <div className="space-y-4">
            <Card><h2 className="mb-1 font-semibold">About</h2><p className="text-sm text-gray-600">{p.about || "No description yet."}</p></Card>
            <Card>
              <h2 className="mb-2 font-semibold">{offeringsLabel[p.kind]}</h2>
              {p.offerings.length ? <div className="flex flex-wrap gap-2">{p.offerings.map((o) => <Badge key={o} tone="blue">{o}</Badge>)}</div> : <p className="text-sm text-gray-500">Nothing listed yet.</p>}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
