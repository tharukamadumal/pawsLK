"use client";
import { PageSkeleton } from "@/components/feedback";
import PageLogo from "@/components/PageLogo";
import { use } from "react";
import ListingInfo from "@/components/ListingInfo";
import { Badge, Card, Stars } from "@/components/ui";
import TrainingRequestForm from "@/components/TrainingRequestForm";
import { Trainer, money, trainerKindLabel } from "@/lib/data";
import { useApi } from "@/lib/useApi";

export default function TrainerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: t, loading, error } = useApi<Trainer>(`/trainers/${id}`);
  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="mb-6"><PageLogo /></div>
      {loading && <PageSkeleton />}
      {error && <p className="py-16 text-center text-gray-500">Trainer not found.</p>}
      {t && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {t.photos.length > 0 ? <ListingInfo name={t.name} d={t} /> : <div className="grid h-48 place-items-center rounded-2xl bg-brand-50 text-7xl" aria-hidden>{t.emoji}</div>}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{t.name}</h1>
                <Badge tone="green">✓ Verified</Badge>
                <Badge tone="blue">{trainerKindLabel[t.kind]}</Badge>
              </div>
              <p className="mt-1 text-sm text-gray-500">{t.city} · <Stars rating={t.rating} reviews={t.reviews} /></p>
            </div>
            <Card><h2 className="mb-1 font-semibold">About</h2><p className="text-sm text-gray-600">{t.about || "No description yet."}</p></Card>
            <Card>
              <h2 className="mb-2 font-semibold">Programmes</h2>
              <div className="flex flex-wrap gap-2">{t.specialties.map((s) => <Badge key={s} tone="blue">{s}</Badge>)}</div>
              <p className="mt-3 text-sm text-gray-600">Trains: {t.species.join(", ")}</p>
              <p className="mt-1 text-sm text-gray-600">Sessions: {t.modes.join(", ")} · {t.sessionMinutes} min each</p>
            </Card>
            <Card>
              <h2 className="mb-2 font-semibold">Experience & credentials</h2>
              <dl className="space-y-1.5 text-sm">
                <div className="flex gap-2"><dt className="w-28 shrink-0 text-gray-500">Experience</dt><dd>{t.experienceYears} year{t.experienceYears !== 1 && "s"}</dd></div>
                <div className="flex gap-2"><dt className="w-28 shrink-0 text-gray-500">Certifications</dt><dd>{t.certifications || "—"}</dd></div>
                <div className="flex gap-2"><dt className="w-28 shrink-0 text-gray-500">Languages</dt><dd>{t.languages.join(", ") || "—"}</dd></div>
              </dl>
            </Card>
            {!t.photos.length && <ListingInfo name={t.name} d={t} showGallery={false} />}
          </div>
          <div className="space-y-3">
            <p className="text-2xl font-bold">{money(t.pricePerSession)} <span className="text-sm font-normal text-gray-500">/ session</span></p>
            <TrainingRequestForm t={t} />
          </div>
        </div>
      )}
    </div>
  );
}
