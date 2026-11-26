"use client";
import { useRouter } from "next/navigation";
import PlaceForm from "@/components/PlaceForm";
import { PageTitle } from "@/components/ui";
import { api } from "@/lib/api";

export default function NewPlace() {
  const router = useRouter();
  return (
    <>
      <PageTitle title="Add a clinic or pet shop" sub="Listings you add are published immediately and have no owner account." />
      <PlaceForm submitLabel="Publish listing" onSave={async (body) => { await api("/admin/places", { method: "POST", body }); router.push("/admin"); }} />
    </>
  );
}
