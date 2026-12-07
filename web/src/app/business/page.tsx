"use client";
import { PageSkeleton } from "@/components/feedback";
import { Button, PageTitle } from "@/components/ui";
import PlaceForm from "@/components/PlaceForm";
import { api } from "@/lib/api";
import { Place } from "@/lib/data";
import { useApi } from "@/lib/useApi";

const banner: Record<string, string> = {
  pending: "⏳ Your listing is awaiting admin approval. It won't appear in search until it's approved — complete your details in the meantime.",
  rejected: "Your listing was not approved. Update your details and contact support.",
  inactive: "Your listing has been deactivated by an admin and is hidden from search. Contact support to have it reactivated.",
};

export default function Business() {
  const { data: p, reload } = useApi<Place>("/place/me");
  return (
    <>
      <PageTitle title="My listing" sub="What people see when they browse clinics and shops."
        action={p?.status === "approved" ? <Button href={`/places/${p.id}`} variant="secondary">View public page</Button> : undefined} />
      {p && p.status !== "approved" && <div role="status" className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{banner[p.status]}</div>}
      {!p ? <PageSkeleton /> : <PlaceForm initial={p} onSave={async (body) => { await api("/place/me", { method: "PUT", body }); reload(); }} />}
    </>
  );
}
