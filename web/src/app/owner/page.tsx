"use client";
import Link from "next/link";
import AppDownloads from "@/components/AppDownloads";
import PetStatus from "@/components/PetStatus";
import ServiceTiles from "@/components/ServiceTiles";
import { Badge, Button, Card, statusTone } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { Booking, CareLog, Pet, TrainingBooking, statusLabel, trainingStatusLabel } from "@/lib/data";
import { fmtRange } from "@/lib/format";
import { useApi } from "@/lib/useApi";

/** Each live stay loads its own latest care update. */
function LiveStatus({ b }: { b: Booking }) {
  const { data: logs = [] } = useApi<CareLog[]>(b.status === "checked_in" ? `/bookings/${b.id}/logs` : null);
  return <PetStatus b={b} latest={logs[0]} href={`/owner/bookings/${b.id}`} />;
}

// Live stays first, then upcoming; finished ones stay in the history list below.
const ACTIVE_ORDER = ["checked_in", "confirmed", "requested"];

export default function OwnerHome() {
  const { user } = useAuth();
  const { data: bookings = [], loading } = useApi<Booking[]>("/bookings");
  const { data: pets = [] } = useApi<Pet[]>("/pets");
  const { data: training = [] } = useApi<TrainingBooking[]>("/training-bookings");
  const tracked = bookings.filter((b) => ACTIVE_ORDER.includes(b.status)).sort((a, b) => ACTIVE_ORDER.indexOf(a.status) - ACTIVE_ORDER.indexOf(b.status));
  const activeTraining = training.filter((t) => t.status === "requested" || t.status === "confirmed");

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">Hello, {user?.name.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-sm text-slate-500">Everything your pet needs, in one place.</p>
        </div>
        <Button href="/providers">Find care</Button>
      </div>

      <h2 className="mb-3 text-lg font-extrabold tracking-tight text-navy">Our services</h2>
      <div className="mb-8"><ServiceTiles /></div>

      <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold tracking-tight text-navy">📡 Pet status</h2>
      <div className="mb-8 space-y-3.5">
        {tracked.map((b) => <LiveStatus key={b.id} b={b} />)}
        {!loading && !tracked.length && (
          <Card className="border-dashed bg-slate-50/70">
            <p className="text-sm text-slate-500">No pets in care right now. <Link href="/providers" className="font-semibold text-brand-700 underline">Find care</Link> and you&apos;ll follow every update here.</p>
          </Card>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h3 className="mb-3.5 font-extrabold tracking-tight text-navy">Upcoming & recent bookings</h3>
          {!loading && !bookings.length && <p className="text-sm text-slate-500">No bookings yet. <Link href="/providers" className="font-semibold text-brand-700 underline">Find care</Link></p>}
          <ul className="space-y-2.5">
            {bookings.slice(0, 3).map((b) => (
              <li key={b.id}>
                <Link href={`/owner/bookings/${b.id}`} className="flex items-center justify-between rounded-xl p-2 text-sm transition hover:bg-slate-50">
                  <span><b className="font-semibold text-navy">{b.provider?.name}</b><span className="block text-xs text-slate-500">{fmtRange(b.fromDate, b.toDate)}</span></span>
                  <Badge tone={statusTone(b.status)}>{statusLabel[b.status]}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h3 className="mb-3.5 font-extrabold tracking-tight text-navy">My pets</h3>
          {!pets.length && <p className="text-sm text-slate-500">No pets yet. <Link href="/owner/pets" className="font-semibold text-brand-700 underline">Add one</Link></p>}
          <ul className="space-y-3">
            {pets.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl bg-slate-50/70 p-2 text-sm ring-1 ring-slate-200/60">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-xl ring-1 ring-brand-500/15">{p.emoji}</span>
                <span><b className="text-navy">{p.name}</b><span className="block text-xs text-slate-500">{p.breed} · {p.age}</span></span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="md:col-span-2">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="font-extrabold tracking-tight text-navy">🎓 Training status</h3>
            <Link href="/owner/training" className="text-sm font-semibold text-brand-700 hover:underline">All training →</Link>
          </div>
          {!activeTraining.length && <p className="text-sm text-slate-500">No active training. <Link href="/trainers" className="font-semibold text-brand-700 underline">Find a trainer</Link></p>}
          <ul className="space-y-2.5">
            {activeTraining.map((t) => (
              <li key={t.id} className="flex items-center justify-between rounded-xl bg-slate-50/70 p-2.5 text-sm ring-1 ring-slate-200/60">
                <span className="font-medium text-navy">{t.pet?.emoji} {t.pet?.name} with {t.trainer?.name}<span className="block text-xs font-normal text-slate-500">{t.programme} · {t.sessions} session{t.sessions !== 1 && "s"}</span></span>
                <Badge tone={statusTone(t.status)}>{trainingStatusLabel[t.status]}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
          <div><h3 className="font-extrabold tracking-tight text-navy">📱 Get the mobile app</h3><p className="text-sm text-slate-500">Track your pet on the go.</p></div>
          <AppDownloads />
        </Card>
      </div>
    </>
  );
}
