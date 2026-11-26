"use client";
import { useState } from "react";
import { Badge, Button, Card, PageTitle, statusTone } from "@/components/ui";
import { api } from "@/lib/api";
import { Booking, Provider, money, statusLabel } from "@/lib/data";
import { fmtRange } from "@/lib/format";
import { useApi } from "@/lib/useApi";

type Action = "confirm" | "decline" | "check-in" | "complete";

export default function ProviderDashboard() {
  const { data: me } = useApi<Provider>("/provider/me");
  const { data: bookings = [], reload, loading } = useApi<Booking[]>("/bookings");
  const [error, setError] = useState("");

  const run = async (fn: () => Promise<unknown>) => {
    try { await fn(); setError(""); reload(); } catch (e) { setError((e as Error).message); }
  };
  const act = (id: string, a: Action) => run(() => api(`/bookings/${id}/${a}`, { method: "PATCH" }));
  const setPaid = (id: string, paid: boolean) => run(() => api(`/bookings/${id}/payment`, { method: "POST", body: { paid } }));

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
        {[["Pets in care", inCare.length], ["Pending requests", requests.length], ["Upcoming", upcoming.length], ["Unpaid", unpaid.length]].map(([k, v]) => (
          <Card key={k} className="border-t-4 border-t-brand-500"><p className="text-3xl font-extrabold text-navy">{v}</p><p className="text-sm text-gray-500">{k}</p></Card>
        ))}
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

      <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-navy"><span className="live-dot" />Pets currently in your care</h2>
      <div className="mb-8 space-y-3">
        {!inCare.length && <p className="text-sm text-gray-500">No pets checked in.</p>}
        {inCare.map((b) => (
          <Card key={b.id} className="flex flex-wrap items-center gap-3 border-emerald-200 bg-gradient-to-br from-emerald-50 to-white">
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
