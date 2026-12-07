"use client";
import { PageSkeleton } from "@/components/feedback";
import { use, useState } from "react";
import { Badge, Button, Card, Field, PageTitle, inputCls, statusTone } from "@/components/ui";
import { api, assetUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Booking, Incident, LogType, Summary, logIcon, money, statusLabel } from "@/lib/data";
import { fmtRange, fmtTime } from "@/lib/format";
import { useApi } from "@/lib/useApi";

const flow = ["requested", "confirmed", "checked_in", "completed"] as const;

export default function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { readOnly } = useAuth();
  const { data: b, error, reload } = useApi<Booking>(`/bookings/${id}`);
  const live = b?.status === "checked_in";
  const { data: sum } = useApi<Summary>(live ? `/bookings/${id}/summary` : null);
  const [reporting, setReporting] = useState(false);
  const [msg, setMsg] = useState("");

  if (error) return <p className="text-sm text-gray-500">Booking not found.</p>;
  if (!b) return <PageSkeleton />;

  const stage = flow.indexOf(b.status as (typeof flow)[number]);
  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); setMsg(ok); setReporting(false); reload(); } catch (e) { setMsg((e as Error).message); }
  };
  const cancel = () => act(() => api(`/bookings/${id}/cancel`, { method: "PATCH" }), "Booking cancelled.");
  const report = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    return act(() => api<Incident>(`/bookings/${id}/incidents`, { method: "POST", body: { severity: f.get("severity"), summary: f.get("summary") } }), "Incident reported. The provider has been notified.");
  };

  return (
    <>
      <PageTitle title={`${b.pet?.emoji} ${b.pet?.name} at ${b.provider?.name}`} sub={`${fmtRange(b.fromDate, b.toDate)} · ${b.service}`}
        action={<Badge tone={statusTone(b.status)}>{statusLabel[b.status]}</Badge>} />
      {msg && <p role="status" className="mb-4 rounded-xl bg-brand-50 p-3 text-sm">{msg}</p>}

      {stage >= 0 && (
        <Card className="mb-6">
          <ol className="flex items-center">
            {flow.map((s, i) => (
              <li key={s} className="flex flex-1 items-center last:flex-none">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${i <= stage ? "bg-brand-600 text-white" : "bg-gray-200 text-gray-500"}`}>{i < stage ? "✓" : i + 1}</span>
                <span className="ml-2 hidden text-xs sm:inline">{statusLabel[s]}</span>
                {i < flow.length - 1 && <span className={`mx-2 h-0.5 flex-1 ${i < stage ? "bg-brand-600" : "bg-gray-200"}`} />}
              </li>
            ))}
          </ol>
        </Card>
      )}

      {live ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {sum?.tasks.missed.map((t) => (
              <div key={t.id} className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                ⚠️ <b>Missed-task alert:</b> {t.title} was due at {fmtTime(t.dueAt)}. We&apos;ve notified the caregiver.
              </div>
            ))}
            <Card>
              <h2 className="mb-4 font-semibold">Today&apos;s timeline</h2>
              {!sum?.timeline.length && <p className="text-sm text-gray-500">No updates yet today.</p>}
              <ul className="space-y-4 border-l-2 border-brand-100 pl-5">
                {sum?.timeline.map((l) => (
                  <li key={l.id} className="relative">
                    <span className="absolute -left-[31px] grid h-6 w-6 place-items-center rounded-full bg-surface text-sm ring-2 ring-brand-100">{logIcon[l.type]}</span>
                    <p className="text-xs text-gray-400">{fmtTime(l.occurredAt)} · {l.type}</p>
                    <p className="text-sm">{l.text || `${l.type} logged.`}</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {l.photoUrl && <img src={assetUrl(l.photoUrl)} alt="Care update" className="mt-2 h-24 w-36 rounded-xl object-cover" />}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <div className="space-y-4">
            {sum && (
              <Card>
                <h2 className="mb-2 font-semibold">Daily summary</h2>
                <ul className="space-y-1 text-sm text-gray-700">
                  {(Object.keys(sum.counts) as LogType[]).filter((t) => sum.counts[t]).map((t) => <li key={t}>{logIcon[t]} {sum.counts[t]} × {t.toLowerCase()}</li>)}
                  {!sum.totalUpdates && <li>No updates yet.</li>}
                  {sum.tasks.missed.length > 0 && <li className="text-red-700">⚠️ {sum.tasks.missed.length} task{sum.tasks.missed.length > 1 && "s"} missed</li>}
                </ul>
              </Card>
            )}
            <PaymentCard b={b} />
            <Button href={`/owner/messages?booking=${id}`} variant="secondary" className="w-full">💬 Message caregiver</Button>
            {!readOnly && <Button variant="danger" className="w-full" onClick={() => setReporting(!reporting)}>Report an incident</Button>}
            {reporting && (
              <Card>
                <form onSubmit={report} className="space-y-3">
                  <Field label="Severity"><select name="severity" className={inputCls}><option>Low</option><option>Medium</option><option>High</option></select></Field>
                  <Field label="What happened?"><textarea name="summary" required rows={3} className={inputCls} /></Field>
                  <Button>Submit report</Button>
                </form>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <Card>
          <p className="text-sm text-gray-600">
            {b.status === "requested" && "Waiting for the provider to confirm. You'll be notified."}
            {b.status === "confirmed" && "Confirmed! Live updates start when your pet is checked in."}
            {b.status === "completed" && "This stay is complete. Daily summaries are kept in your booking history."}
            {(b.status === "declined" || b.status === "cancelled") && `This booking was ${b.status}.`}
          </p>
          <p className="mt-2 text-sm">Total: <b>{money(b.total)}</b> · {b.paid ? "Paid" : "Unpaid"}</p>
          {!readOnly && (b.status === "requested" || b.status === "confirmed") && <Button variant="secondary" className="mt-4" onClick={cancel}>Cancel booking</Button>}
        </Card>
      )}
    </>
  );
}

function PaymentCard({ b }: { b: Booking }) {
  return (
    <Card>
      <h2 className="mb-2 font-semibold">Payment</h2>
      <p className="text-sm">{money(b.total)} · <Badge tone={b.paid ? "green" : "amber"}>{b.paid ? "Paid" : "Unpaid"}</Badge></p>
      <p className="mt-1 text-xs text-gray-500">Pay the provider directly; they&apos;ll mark it paid.</p>
    </Card>
  );
}
