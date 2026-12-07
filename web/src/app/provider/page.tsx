"use client";
import { useState } from "react";
import { useToast } from "@/components/Toast";
import { Badge, Button, Card, PageTitle, StatCard, statusTone } from "@/components/ui";
import { api } from "@/lib/api";
import { Booking, Provider, money, statusLabel } from "@/lib/data";
import { countByDay, fmtRange } from "@/lib/format";
import { useApi } from "@/lib/useApi";

type Action = "confirm" | "decline" | "check-in" | "complete";
const DONE: Record<Action, string> = { confirm: "Booking confirmed", decline: "Booking declined", "check-in": "Pet checked in", complete: "Pet checked out" };

export default function ProviderDashboard() {
  const { data: me } = useApi<Provider>("/provider/me");
  const { data: bookings = [], reload, loading } = useApi<Booking[]>("/bookings");
  const [error, setError] = useState("");
  const toast = useToast();

  const run = async (fn: () => Promise<unknown>, done: string) => {
    try { await fn(); setError(""); reload(); toast(done); } catch (e) { setError((e as Error).message); }
  };
  const act = (id: string, a: Action) => run(() => api(`/bookings/${id}/${a}`, { method: "PATCH" }), DONE[a]);
  const setPaid = (id: string, paid: boolean) => run(() => api(`/bookings/${id}/payment`, { method: "POST", body: { paid } }), paid ? "Marked as paid" : "Marked as unpaid");

  const requests = bookings.filter((b) => b.status === "requested");
  const upcoming = bookings.filter((b) => b.status === "confirmed");
  const inCare = bookings.filter((b) => b.status === "checked_in");
  const unpaid = bookings.filter((b) => !b.paid && b.status !== "declined" && b.status !== "cancelled" && b.status !== "requested");

  return (
    <>
      <PageTitle title="Dashboard" sub={me ? `Today at ${me.name}` : undefined} action={<Button href="/provider/log">Open care log</Button>} />
      {me && me.status !== "approved" && (
        <div role="status" className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {me.status === "pending" ? "⏳ Your listing is awaiting admin approval. Owners can't find or book you until it's approved." : "Your listing was not approved. Update your details and contact support."}
        </div>
      )}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Pets in care" value={inCare.length} />
        <StatCard label="Pending requests" value={requests.length} hint={requests.length ? "Needs your reply" : undefined} />
        <StatCard label="Upcoming" value={upcoming.length} hint="Arrivals, next 7 days" spark={countByDay(upcoming.map((b) => b.fromDate))} />
        <StatCard label="Unpaid" value={unpaid.length} />
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-navy"><span className="live-dot" />Pets currently in your care</h2>
      <div className="mb-8 space-y-3">
        {!inCare.length && <p className="text-sm text-gray-500">No pets checked in.</p>}
        {inCare.map((b) => (
          <Card key={b.id} className="flex flex-wrap items-center gap-3 border-emerald-200 bg-gradient-to-br from-emerald-50 to-surface">
            <span className="text-3xl">{b.pet?.emoji}</span>
            <div className="flex-1"><p className="font-semibold">{b.pet?.name} · {b.pet?.breed}</p><p className="text-sm text-gray-500">{b.owner?.name} · {fmtRange(b.fromDate, b.toDate)} · {money(b.total)}</p></div>
            <Badge tone={statusTone(b.status)}>{statusLabel[b.status]}</Badge>
            <Badge tone={b.paid ? "green" : "amber"}>{b.paid ? "Paid" : "Unpaid"}</Badge>
            <Button variant="secondary" onClick={() => setPaid(b.id, !b.paid)}>{b.paid ? "Mark unpaid" : "Mark as paid"}</Button>
            <Button onClick={() => act(b.id, "complete")}>Check out</Button>
          </Card>
        ))}
      </div>
      <h2 className="mb-3 font-semibold">Booking requests</h2>
      <div className="mb-8 space-y-3">
        {!loading && !requests.length && <p className="text-sm text-gray-500">No pending requests.</p>}
        {requests.map((r) => (
          <Card key={r.id} className="flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold">{r.owner?.name} <span className="font-normal text-gray-500">· {r.pet?.emoji} {r.pet?.name}</span></p>
              <p className="text-sm text-gray-500">{fmtRange(r.fromDate, r.toDate)} · {r.service} · {money(r.total)}</p>
              {r.notes && <p className="mt-1 text-sm text-gray-600">“{r.notes}”</p>}
            </div>
            <div className="flex gap-2">
              <Button onClick={() => act(r.id, "confirm")}>Confirm</Button>
              <Button variant="secondary" onClick={() => act(r.id, "decline")}>Decline</Button>
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 font-semibold">Upcoming</h2>
      <div className="mb-8 space-y-3">
        {!upcoming.length && <p className="text-sm text-gray-500">Nothing confirmed yet.</p>}
        {upcoming.map((b) => (
          <Card key={b.id} className="flex flex-wrap items-center gap-3">
            <span className="text-3xl">{b.pet?.emoji}</span>
            <div className="flex-1"><p className="font-semibold">{b.pet?.name} · {b.pet?.breed}</p><p className="text-sm text-gray-500">{b.owner?.name} · {fmtRange(b.fromDate, b.toDate)}</p></div>
            <Button onClick={() => act(b.id, "check-in")}>Check in</Button>
          </Card>
        ))}
      </div>

    </>
  );
}
