"use client";
import { useState } from "react";
import { Badge, Button, Card, PageTitle, statusTone } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { TrainingBooking, money, trainingStatusLabel } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/useApi";

export default function OwnerTraining() {
  const { readOnly } = useAuth();
  const { data: items = [], loading, error, reload } = useApi<TrainingBooking[]>("/training-bookings");
  const [msg, setMsg] = useState("");

  const cancel = async (id: string) => {
    try { await api(`/training-bookings/${id}/cancel`, { method: "PATCH" }); setMsg("Request cancelled."); reload(); }
    catch (e) { setMsg((e as Error).message); }
  };

  return (
    <>
      <PageTitle title="Pet training" sub="Your training requests and sessions." action={<Button href="/trainers">Find a trainer</Button>} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      {msg && <p role="status" className="mb-4 rounded-xl bg-brand-50 p-3 text-sm">{msg}</p>}
      {!loading && !items.length && <p className="text-sm text-gray-500">No training requests yet. <a href="/trainers" className="text-brand-700 underline">Find a trainer</a></p>}
      <div className="space-y-3">
        {items.map((b) => (
          <Card key={b.id} className="flex flex-wrap items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-2xl">{b.trainer?.emoji}</span>
            <div className="flex-1">
              <p className="font-semibold">{b.trainer?.name}</p>
              <p className="text-sm text-gray-500">{b.pet?.emoji} {b.pet?.name} · {b.programme} · {b.sessions} session{b.sessions !== 1 && "s"} from {fmtDate(b.startDate)} · {b.mode}</p>
              {b.status === "confirmed" && <p className="mt-1 text-xs text-emerald-700">Confirmed — the trainer will contact you to schedule sessions.</p>}
            </div>
            <div className="text-right text-sm">
              <p className="font-medium">{money(b.total)}</p>
              <p className="text-xs text-gray-500">{b.paid ? "Paid" : "Unpaid"}</p>
            </div>
            <Badge tone={statusTone(b.status)}>{trainingStatusLabel[b.status]}</Badge>
            {!readOnly && (b.status === "requested" || b.status === "confirmed") && <Button variant="secondary" onClick={() => cancel(b.id)}>Cancel</Button>}
          </Card>
        ))}
      </div>
    </>
  );
}
