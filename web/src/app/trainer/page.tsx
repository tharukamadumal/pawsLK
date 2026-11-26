"use client";
import { useState } from "react";
import { Badge, Button, Card, PageTitle, statusTone } from "@/components/ui";
import { api } from "@/lib/api";
import { Trainer, TrainingBooking, money, trainingStatusLabel } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/useApi";

type Action = "confirm" | "decline" | "complete";

export default function TrainerDashboard() {
  const { data: me } = useApi<Trainer>("/trainer/me");
  const { data: items = [], reload, loading } = useApi<TrainingBooking[]>("/training-bookings");
  const [error, setError] = useState("");

  const run = async (fn: () => Promise<unknown>) => {
    try { await fn(); setError(""); reload(); } catch (e) { setError((e as Error).message); }
  };
  const act = (id: string, a: Action) => run(() => api(`/training-bookings/${id}/${a}`, { method: "PATCH" }));
  const setPaid = (id: string, paid: boolean) => run(() => api(`/training-bookings/${id}/payment`, { method: "POST", body: { paid } }));

  const requests = items.filter((b) => b.status === "requested");
  const active = items.filter((b) => b.status === "confirmed");
  const done = items.filter((b) => b.status === "completed");
  const unpaid = items.filter((b) => !b.paid && (b.status === "confirmed" || b.status === "completed"));

  const line = (b: TrainingBooking) => `${b.pet?.emoji} ${b.pet?.name} (${b.pet?.breed || b.pet?.species}) · ${b.programme} · ${b.sessions} × ${b.mode} from ${fmtDate(b.startDate)}`;

  return (
    <>
      <PageTitle title="Dashboard" sub={me ? `Training requests for ${me.name}` : undefined} action={<Button href="/trainer/profile">Edit profile</Button>} />
      {me && me.status !== "approved" && (
        <div role="status" className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {me.status === "pending" ? "⏳ Your profile is awaiting admin approval. Owners can't find or book you until it's approved. Complete your profile in the meantime." : "Your profile was not approved. Update your details and contact support."}
        </div>
      )}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Pending requests", requests.length], ["Active", active.length], ["Completed", done.length], ["Unpaid", unpaid.length]].map(([k, v]) => (
          <Card key={k}><p className="text-2xl font-bold">{v}</p><p className="text-sm text-gray-500">{k}</p></Card>
        ))}
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

      <h2 className="mb-3 font-semibold">New requests</h2>
      <div className="mb-8 space-y-3">
        {!loading && !requests.length && <p className="text-sm text-gray-500">No pending requests.</p>}
        {requests.map((b) => (
          <Card key={b.id} className="flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold">{b.owner?.name}</p>
              <p className="text-sm text-gray-500">{line(b)} · {money(b.total)}</p>
              {b.notes && <p className="mt-1 text-sm text-gray-600">“{b.notes}”</p>}
            </div>
            <div className="flex gap-2">
              <Button onClick={() => act(b.id, "confirm")}>Confirm</Button>
              <Button variant="secondary" onClick={() => act(b.id, "decline")}>Decline</Button>
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 font-semibold">Active training</h2>
      <div className="mb-8 space-y-3">
        {!active.length && <p className="text-sm text-gray-500">Nothing in progress.</p>}
        {active.map((b) => (
          <Card key={b.id} className="flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold">{b.owner?.name} <span className="font-normal text-gray-500">· {b.owner?.email}{b.owner?.phone ? ` · ${b.owner.phone}` : ""}</span></p>
              <p className="text-sm text-gray-500">{line(b)} · {money(b.total)}</p>
            </div>
            <Badge tone={b.paid ? "green" : "amber"}>{b.paid ? "Paid" : "Unpaid"}</Badge>
            <Button variant="secondary" onClick={() => setPaid(b.id, !b.paid)}>{b.paid ? "Mark unpaid" : "Mark as paid"}</Button>
            <Button onClick={() => act(b.id, "complete")}>Mark completed</Button>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 font-semibold">History</h2>
      <div className="space-y-3">
        {!items.some((b) => !["requested", "confirmed"].includes(b.status)) && <p className="text-sm text-gray-500">No past requests.</p>}
        {items.filter((b) => !["requested", "confirmed"].includes(b.status)).map((b) => (
          <Card key={b.id} className="flex flex-wrap items-center gap-3">
            <div className="flex-1"><p className="font-semibold">{b.owner?.name}</p><p className="text-sm text-gray-500">{line(b)}</p></div>
            <Badge tone={statusTone(b.status)}>{trainingStatusLabel[b.status]}</Badge>
            {b.status === "completed" && <Button variant="secondary" onClick={() => setPaid(b.id, !b.paid)}>{b.paid ? "Mark unpaid" : "Mark as paid"}</Button>}
          </Card>
        ))}
      </div>
    </>
  );
}
