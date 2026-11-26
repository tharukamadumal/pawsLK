"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Message } from "@/lib/data";
import { fmtTime } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import { Card, inputCls } from "./ui";

const POLL_MS = 10_000;

/** Booking chat between owner and provider; refreshes every 10s. */
export default function Chat({ bookingId, myId }: { bookingId: string; myId: string }) {
  const { readOnly } = useAuth();
  const { data: msgs = [], reload } = useApi<Message[]>(`/bookings/${bookingId}/messages`);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { const t = setInterval(reload, POLL_MS); return () => clearInterval(t); }, [reload]);
  useEffect(() => { end.current?.scrollIntoView?.({ block: "end" }); }, [msgs.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await api(`/bookings/${bookingId}/messages`, { method: "POST", body: { text: text.trim() } });
      setText(""); setError("");
      reload();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <Card className="flex h-[60vh] flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {!msgs.length && <p className="py-8 text-center text-sm text-slate-400">No messages yet.</p>}
        {msgs.map((m) => {
          const mine = m.senderId === myId;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : ""}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs ${mine ? "bg-brand-600 text-white ring-1 ring-inset ring-white/15" : "bg-gray-100 text-navy ring-1 ring-inset ring-slate-200/70"}`}>
                {m.text}<span className="mt-1 block text-[10px] opacity-65">{fmtTime(m.createdAt)}</span>
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      <form className="mt-3 flex gap-2 border-t border-slate-100 pt-3" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} disabled={readOnly} placeholder={readOnly ? "Guests can't send messages" : "Type a message…"} className={inputCls} />
        <button disabled={readOnly} className="rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-white shadow-sm transition hover:shadow-pop disabled:opacity-40">Send</button>
      </form>
    </Card>
  );
}
