import { Spinner } from "@/components/feedback";

export default function Loading() {
  return (
    <div role="status" className="grid min-h-[50vh] place-items-center text-sm text-slate-500">
      <span className="inline-flex items-center gap-2"><Spinner className="h-4 w-4 text-brand-600" />Loading…</span>
    </div>
  );
}
