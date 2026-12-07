"use client";
import { CircleAlert, CircleCheck } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

type Tone = "success" | "error";
type ToastItem = { id: number; message: string; tone: Tone };
type Push = (message: string, tone?: Tone) => void;

const ToastContext = createContext<Push>(() => {});
export const useToast = () => useContext(ToastContext);

let nextId = 1;

/** Non-blocking confirmations; each toast clears itself after a few seconds. */
export function ToastProvider({ children, durationMs = 4000 }: { children: React.ReactNode; durationMs?: number }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback<Push>((message, tone = "success") => {
    const id = nextId++;
    setItems((cur) => [...cur, { id, message, tone }]);
    setTimeout(() => setItems((cur) => cur.filter((t) => t.id !== id)), durationMs);
  }, [durationMs]);
  const value = useMemo(() => push, [push]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6">
        {items.map((t) => (
          <div key={t.id} role="status" className="animate-pop-in pointer-events-auto flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-surface px-4 py-3 text-sm font-medium text-navy shadow-pop">
            {t.tone === "success"
              ? <CircleCheck className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              : <CircleAlert className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
