"use client";
import Link from "next/link";
import { CalendarX } from "lucide-react";
import { EmptyState } from "@/components/feedback";
import { Badge, Button, Card, PageTitle, statusTone } from "@/components/ui";
import { Booking, money, statusLabel } from "@/lib/data";
import { fmtRange } from "@/lib/format";
import { useApi } from "@/lib/useApi";

export default function Bookings() {
  const { data: bookings = [], loading, error } = useApi<Booking[]>("/bookings");
  return (
    <>
      <PageTitle title="Bookings" sub="Your booking history and requests." />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!loading && !bookings.length && <EmptyState icon={<CalendarX className="h-6 w-6" aria-hidden="true" />} title="No bookings yet" hint="When you book a stay it will show up here." action={<Button href="/providers">Find care</Button>} />}
      <div className="space-y-3">
        {bookings.map((b) => (
          <Link key={b.id} href={`/owner/bookings/${b.id}`} className="block">
            <Card className="flex flex-wrap items-center gap-4 transition hover:shadow-md">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-2xl">{b.provider?.emoji}</span>
              <div className="flex-1">
                <p className="font-semibold">{b.provider?.name}</p>
                <p className="text-sm text-gray-500">{b.pet?.emoji} {b.pet?.name} · {fmtRange(b.fromDate, b.toDate)} · {b.service}</p>
              </div>
              <div className="text-right text-sm">
                <p className="font-medium">{money(b.total)}</p>
                <p className="text-xs text-gray-500">{b.paid ? "Paid" : "Unpaid"}</p>
              </div>
              <Badge tone={statusTone(b.status)}>{statusLabel[b.status]}</Badge>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
