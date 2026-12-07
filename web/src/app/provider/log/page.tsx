"use client";
import { useState } from "react";
import BookingPicker from "@/components/BookingPicker";
import { useToast } from "@/components/Toast";
import { Button, Card, PageTitle, inputCls } from "@/components/ui";
import { api, assetUrl, upload } from "@/lib/api";
import { Booking, CareLog, CareTask, LogType, logIcon } from "@/lib/data";
import { fmtTime } from "@/lib/format";
import { useApi } from "@/lib/useApi";

const types = Object.keys(logIcon) as LogType[];

export default function CareLogPage() {
  const { data = [], loading } = useApi<Booking[]>("/bookings?status=checked_in");
  const [picked, setPicked] = useState<string>();
  const id = picked ?? data[0]?.id;
  const current = data.find((b) => b.id === id);
  const { data: log = [], reload } = useApi<CareLog[]>(id ? `/bookings/${id}/logs` : null);
  const { data: tasks = [], reload: reloadTasks } = useApi<CareTask[]>(id ? `/bookings/${id}/tasks` : null);

  const [type, setType] = useState<LogType>("Feeding");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<File>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const photoUrl = photo ? (await upload(photo)).url : undefined;
      await api(`/bookings/${id}/logs`, { method: "POST", body: { type, text: text || undefined, photoUrl, clientId: crypto.randomUUID() } });
      setText(""); setPhoto(undefined);
      reload(); reloadTasks();
      toast("Update saved and owner notified");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <PageTitle title="Care log" sub={current ? `Logging for ${current.pet?.name} ${current.pet?.emoji} · ${current.owner?.name}` : undefined} />
      {!loading && !current && <p className="text-sm text-gray-500">No pets are checked in. Check a pet in from the dashboard to start logging.</p>}
      {current && (
        <>
          {data.length > 1 && <BookingPicker bookings={data} value={id} onChange={setPicked} who="provider" />}
          <Card className="mb-4">
            <form onSubmit={add} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {types.map((t) => (
                  <button type="button" key={t} onClick={() => setType(t)} aria-pressed={type === t}
                    className={`rounded-xl border py-3 text-sm font-medium ${type === t ? "border-brand-500 bg-brand-50 text-brand-700" : "border-black/10"}`}>
                    <span className="block text-2xl">{logIcon[t]}</span>{t}
                  </button>
                ))}
              </div>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Add details (optional)…" className={inputCls} />
              <div className="flex gap-2">
                <label className={`flex flex-1 cursor-pointer items-center justify-center rounded-xl border py-3 text-sm ${photo ? "border-brand-500 bg-brand-50" : "border-black/10"}`}>
                  📷 {photo ? "Photo attached" : "Add photo"}
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => setPhoto(e.target.files?.[0])} />
                </label>
                <Button type="submit" loading={busy} className="flex-1 !py-3">{busy ? "Saving…" : "Save & notify owner"}</Button>
              </div>
              {error && <p role="alert" className="text-center text-sm text-red-600">{error}</p>}
            </form>
          </Card>

          {tasks.length > 0 && (
            <>
              <h2 className="mb-2 font-semibold">Scheduled tasks</h2>
              <ul className="mb-4 space-y-2">
                {tasks.map((t) => (
                  <li key={t.id} className="flex gap-3 rounded-xl bg-surface p-3 text-sm shadow-sm">
                    <span className="text-xl">{logIcon[t.type]}</span>
                    <span className="flex-1">{t.title}</span>
                    <span className={t.status === "missed" ? "text-red-600" : t.status === "done" ? "text-emerald-600" : "text-gray-400"}>{t.status === "done" ? "✓ done" : `${t.status} · ${fmtTime(t.dueAt)}`}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2 className="mb-2 font-semibold">Updates</h2>
          <ul className="space-y-2">
            {!log.length && <li className="text-sm text-gray-500">Nothing logged yet.</li>}
            {log.map((l) => (
              <li key={l.id} className="flex gap-3 rounded-xl bg-surface p-3 text-sm shadow-sm">
                <span className="text-xl">{logIcon[l.type]}</span>
                <span className="flex-1">{l.text || `${l.type} logged.`}{/* eslint-disable-next-line @next/next/no-img-element */}{l.photoUrl && <img src={assetUrl(l.photoUrl)} alt="" className="mt-2 h-20 rounded-lg" />}</span>
                <span className="text-gray-400">{fmtTime(l.occurredAt)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
