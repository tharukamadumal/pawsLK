"use client";
import { useState } from "react";
import { inputCls } from "@/components/ui";
import { Badge, Button, Card, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { AdminUser, Incident, Place, Provider, Trainer, placeKindLabel, trainerKindLabel } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/useApi";

type PendingProvider = Provider & { user?: { name: string; email: string } };
type PendingTrainer = Trainer & { user?: { name: string; email: string } };
type Kind = "provider" | "trainer" | "place";
type Row = { kind: Kind; id: string; name: string; label: string; city: string; status: string; category: string };

// Filter chips over every listing type an admin can switch on or off.
const CATEGORIES = [
  ["all", "All"], ["Boarding", "🏡 Boarding"], ["Daycare", "🎾 Daycare"], ["Pet home", "🛋️ Pet homes"], ["Caregiver", "🦮 Caregivers"],
  ["trainer", "🎓 Trainers"], ["clinic", "🏥 Clinics"], ["shop", "🛍️ Pet shops"],
] as const;

export default function Admin() {
  const { data: users = [], reload: reloadUsers } = useApi<AdminUser[]>("/admin/users");
  const { data: pending = [], reload: reloadPending } = useApi<PendingProvider[]>("/admin/providers?status=pending");
  const { data: pendingTrainers = [], reload: reloadTrainers } = useApi<PendingTrainer[]>("/admin/trainers?status=pending");
  const { data: pendingPlaces = [], reload: reloadPlaces } = useApi<(Place & { user?: { email: string } })[]>("/admin/places?status=pending");
  const { data: allProviders = [], reload: reloadAllProviders } = useApi<Provider[]>("/admin/providers");
  const { data: allTrainers = [], reload: reloadAllTrainers } = useApi<Trainer[]>("/admin/trainers");
  const { data: allPlaces = [], reload: reloadAllPlaces } = useApi<Place[]>("/admin/places");
  const { data: incidents = [], reload: reloadIncidents } = useApi<Incident[]>("/admin/incidents?status=open");
  const [error, setError] = useState("");
  const [category, setCategory] = useState("all");
  const [state, setState] = useState("");
  const [q, setQ] = useState("");

  const run = async (fn: () => Promise<unknown>, reload: () => void) => {
    try { await fn(); setError(""); reload(); } catch (e) { setError((e as Error).message); }
  };
  const review = (id: string, action: "approve" | "reject") => run(() => api(`/admin/providers/${id}/${action}`, { method: "PATCH" }), reloadPending);
  const reviewTrainer = (id: string, action: "approve" | "reject") => run(() => api(`/admin/trainers/${id}/${action}`, { method: "PATCH" }), reloadTrainers);
  const reviewPlace = (id: string, action: "approve" | "reject") => run(() => api(`/admin/places/${id}/${action}`, { method: "PATCH" }), () => { reloadPlaces(); reloadAllPlaces(); });
  const toggle = (r: Row) => run(() => api(`/admin/listings/${r.kind}/${r.id}/${r.status === "inactive" ? "activate" : "deactivate"}`, { method: "PATCH" }),
    () => { reloadAllProviders(); reloadAllTrainers(); reloadAllPlaces(); });
  const rows: Row[] = [
    ...allProviders.map((p) => ({ kind: "provider" as const, id: p.id, name: p.name, label: `Care provider · ${p.type}`, city: p.city, status: p.status, category: p.type })),
    ...allTrainers.map((t) => ({ kind: "trainer" as const, id: t.id, name: t.name, label: trainerKindLabel[t.kind], city: t.city, status: t.status, category: "trainer" })),
    ...allPlaces.map((p) => ({ kind: "place" as const, id: p.id, name: p.name, label: placeKindLabel[p.kind], city: p.city, status: p.status, category: p.kind })),
  ].filter((r) => r.status === "approved" || r.status === "inactive");
  const count = (c: string) => rows.filter((r) => c === "all" || r.category === c).length;
  const shown = rows.filter((r) => (category === "all" || r.category === category) && (!state || r.status === state)
    && (!q.trim() || `${r.name} ${r.city}`.toLowerCase().includes(q.trim().toLowerCase())));
  const resolve = (id: string) => run(() => api(`/admin/incidents/${id}/resolve`, { method: "PATCH" }), reloadIncidents);
  const suspend = (userId: string) => run(() => api(`/admin/users/${userId}/suspend`, { method: "PATCH" }), reloadUsers);
  const suspended = (userId?: string) => users.find((u) => u.id === userId)?.status === "suspended";

  return (
    <>
      <PageTitle title="Admin console" sub="Approve, activate or deactivate any boarding, daycare, training, clinic or shop profile." />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[["Owners", users.filter((u) => u.role === "owner").length], ["Providers", users.filter((u) => u.role === "provider").length], ["Trainers", users.filter((u) => u.role === "trainer").length], ["Pending approvals", pending.length + pendingTrainers.length + pendingPlaces.length], ["Open incidents", incidents.length]].map(([k, v]) => (
          <Card key={k} className="border-t-4 border-t-brand-500"><p className="text-3xl font-extrabold text-navy">{v}</p><p className="text-sm text-gray-500">{k}</p></Card>
        ))}
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

      <h2 className="mb-3 font-semibold">Providers awaiting verification</h2>
      <div className="mb-8 space-y-3">
        {!pending.length && <p className="text-sm text-gray-500">Nothing to review.</p>}
        {pending.map((p) => (
          <Card key={p.id} className="flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold">{p.name}</p>
              <p className="text-sm text-gray-500">{p.type} · {p.city || "—"} · {p.verificationDocs || "no documents"} · {p.user?.email}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => review(p.id, "approve")}>Approve</Button>
              <Button variant="secondary" onClick={() => review(p.id, "reject")}>Reject</Button>
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 font-semibold">Trainers awaiting verification</h2>
      <div className="mb-8 space-y-3">
        {!pendingTrainers.length && <p className="text-sm text-gray-500">No trainers to review.</p>}
        {pendingTrainers.map((t) => (
          <Card key={t.id} className="flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold">{t.name}</p>
              <p className="text-sm text-gray-500">{trainerKindLabel[t.kind]} · {t.city || "—"} · {t.verificationDocs || "no documents"} · {t.user?.email}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => reviewTrainer(t.id, "approve")}>Approve</Button>
              <Button variant="secondary" onClick={() => reviewTrainer(t.id, "reject")}>Reject</Button>
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 font-semibold">Clinics & pet shops awaiting verification</h2>
      <div className="mb-8 space-y-3">
        {!pendingPlaces.length && <p className="text-sm text-gray-500">No clinics or shops to review.</p>}
        {pendingPlaces.map((p) => (
          <Card key={p.id} className="flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold">{p.name}</p>
              <p className="text-sm text-gray-500">{placeKindLabel[p.kind]} · {p.city || "—"} · {p.verificationDocs || "no documents"} · {p.user?.email}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => reviewPlace(p.id, "approve")}>Approve</Button>
              <Button variant="secondary" onClick={() => reviewPlace(p.id, "reject")}>Reject</Button>
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mb-1 font-semibold">Manage live listings</h2>
      <p className="mb-3 text-sm text-gray-500">Deactivating hides a listing from search until you reactivate it.</p>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Listing type">
        {CATEGORIES.map(([key, label]) => (
          <button key={key} onClick={() => setCategory(key)} aria-pressed={category === key}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${category === key ? "bg-brand-gradient text-white shadow" : "bg-surface text-gray-600 hover:bg-brand-50"}`}>
            {label} ({count(key)})
          </button>
        ))}
      </div>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or city" aria-label="Search listings" className={inputCls} />
        <select value={state} onChange={(e) => setState(e.target.value)} aria-label="Listing state" className={inputCls}>
          <option value="">All statuses</option><option value="approved">Active only</option><option value="inactive">Inactive only</option>
        </select>
      </div>
      <div className="mb-8 space-y-3">
        {!rows.length && <p className="text-sm text-gray-500">No live listings.</p>}
        {!!rows.length && !shown.length && <p className="text-sm text-gray-500">No listings match these filters.</p>}
        {shown.map((r) => (
          <Card key={`${r.kind}-${r.id}`} className="flex flex-wrap items-center gap-3">
            <div className="flex-1"><p className="font-semibold">{r.name}</p><p className="text-sm text-gray-500">{r.label} · {r.city || "—"}</p></div>
            <Badge tone={r.status === "inactive" ? "red" : "green"}>{r.status === "inactive" ? "Inactive" : "Active"}</Badge>
            <Button variant={r.status === "inactive" ? "primary" : "secondary"} onClick={() => toggle(r)}>{r.status === "inactive" ? "Reactivate" : "Deactivate"}</Button>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 font-semibold">Flagged incidents</h2>
      <div className="space-y-3">
        {!incidents.length && <p className="text-sm text-gray-500">No open incidents.</p>}
        {incidents.map((i) => {
          const owner = i.booking?.provider?.userId;
          return (
            <Card key={i.id} className="flex flex-wrap items-center gap-3">
              <div className="flex-1">
                <p className="font-semibold">{i.booking?.provider?.name} <span className="font-normal text-gray-500">· {fmtDate(i.createdAt)}</span></p>
                <p className="text-sm text-gray-600">{i.summary}</p>
              </div>
              <Badge tone={i.severity === "Low" ? "gray" : "amber"}>{i.severity}</Badge>
              <Button variant="secondary" onClick={() => resolve(i.id)}>Resolve</Button>
              <Button variant="danger" disabled={!owner || suspended(owner)} onClick={() => owner && suspend(owner)}>{suspended(owner) ? "Suspended" : "Suspend provider"}</Button>
            </Card>
          );
        })}
      </div>
    </>
  );
}
