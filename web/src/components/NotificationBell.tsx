"use client";
import { Bell } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { AppNotification } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/useApi";

/** Bell with an unread count; the list is fetched only once the panel is opened. */
export default function NotificationBell() {
  const { data: unread = [], reload: reloadUnread } = useApi<AppNotification[]>("/notifications?unread=true");
  const [open, setOpen] = useState(false);
  const { data: all, reload: reloadAll } = useApi<AppNotification[]>(open ? "/notifications" : null);

  const markAll = async () => {
    try { await api("/notifications/read-all", { method: "POST" }); } catch { /* the list below stays as is */ }
    reloadUnread(); reloadAll();
  };
  const count = unread.length;
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="true"
        aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-surface text-navy transition hover:border-brand-500/40 hover:text-brand-700">
        <Bell className="h-5 w-5" aria-hidden="true" />
        {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-xs font-bold text-white">{count > 9 ? "9+" : count}</span>}
      </button>
      {open && (
        <div role="region" aria-label="Notifications" className="animate-pop-in absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200/80 bg-surface p-2 shadow-pop">
          <div className="flex items-center justify-between px-2 py-1.5">
            <p className="text-sm font-bold text-navy">Notifications</p>
            {count > 0 && <button type="button" onClick={markAll} className="text-xs font-semibold text-brand-700 hover:underline">Mark all read</button>}
          </div>
          {!all ? <p className="px-2 py-4 text-sm text-slate-500">Loading…</p> : !all.length ? <p className="px-2 py-4 text-sm text-slate-500">You&apos;re all caught up.</p> : (
            <ul className="max-h-80 space-y-1 overflow-y-auto">
              {all.slice(0, 10).map((n) => (
                <li key={n.id} className={`rounded-xl px-3 py-2 text-sm ${n.readAt ? "" : "bg-brand-50"}`}>
                  <p className="font-semibold text-navy">{n.title}</p>
                  {n.body && <p className="text-xs text-slate-600">{n.body}</p>}
                  <p className="mt-0.5 text-xs text-slate-500">{fmtDate(n.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
