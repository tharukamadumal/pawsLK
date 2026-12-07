"use client";
import PageLogo from "@/components/PageLogo";
import { use } from "react";
import BookingForm from "@/components/BookingForm";
import ListingInfo from "@/components/ListingInfo";
import { BadgeCheck, Camera, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/feedback";
import { Badge, Card, Stars } from "@/components/ui";
import { Provider, money, typeArt } from "@/lib/data";
import { useApi } from "@/lib/useApi";

export default function ProviderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: p, loading, error } = useApi<Provider>(`/providers/${id}`);
  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="mb-6"><PageLogo /></div>
      <Link href="/providers" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-700"><ChevronLeft className="h-4 w-4" aria-hidden="true" />All providers</Link>
      {loading && (
        <div role="status" className="grid gap-6 lg:grid-cols-3">
          <span className="sr-only">Loading…</span>
          <div className="space-y-4 lg:col-span-2"><Skeleton className="h-64 rounded-2xl" /><Skeleton className="h-8 w-1/2" /><Skeleton className="h-32 rounded-2xl" /></div>
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      )}
      {error && <p className="py-16 text-center text-gray-500">Provider not found.</p>}
      {p && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {!p.photos.length && /* eslint-disable-next-line @next/next/no-img-element */ <img src={typeArt[p.type]} alt={`${p.type} illustration`} className="h-64 w-full rounded-2xl object-cover" />}
            {p.photos.length > 0 && <ListingInfo name={p.name} d={p} />}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{p.name}</h1>
                <Badge tone="green"><BadgeCheck className="h-3 w-3" aria-hidden="true" />Verified</Badge>
              </div>
              <p className="mt-1 text-sm text-gray-500">{p.type} · {p.city} · <Stars rating={p.rating} reviews={p.reviews} /></p>
            </div>
            <Card><h2 className="mb-1 font-semibold">About</h2><p className="text-sm text-gray-600">{p.about}</p></Card>
            <Card>
              <h2 className="mb-2 font-semibold">Services & pets</h2>
              <div className="flex flex-wrap gap-2">{p.services.map((s) => <Badge key={s} tone="blue">{s}</Badge>)}</div>
              <p className="mt-3 text-sm text-gray-600">Accepts: {p.species.join(", ")}</p>
            </Card>
            {!p.photos.length && <ListingInfo name={p.name} d={p} showGallery={false} />}
            <Card><h2 className="mb-1 font-semibold">Cancellation policy</h2><p className="text-sm text-gray-600">{p.cancellation}</p></Card>
            <Card>
              <h2 className="mb-1 flex items-center gap-2 font-semibold"><Camera className="h-4 w-4 text-brand-600" aria-hidden="true" />Care tracking included</h2>
              <p className="text-sm text-gray-600">Every feed, medication, walk and nap is logged with a timestamp and photo, and you get a daily summary.</p>
            </Card>
          </div>
          <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
            <p className="text-2xl font-bold">{money(p.price)} <span className="text-sm font-normal text-gray-500">/ night</span></p>
            <BookingForm p={p} />
          </div>
        </div>
      )}
    </div>
  );
}
