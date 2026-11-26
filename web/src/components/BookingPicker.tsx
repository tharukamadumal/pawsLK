"use client";
import { Booking, statusLabel } from "@/lib/data";
import { fmtRange } from "@/lib/format";
import { inputCls } from "./ui";

/** Select box for choosing which booking a page (messages, care log) is about. */
export default function BookingPicker({ bookings, value, onChange, who }:
  { bookings: Booking[]; value?: string; onChange: (id: string) => void; who: "provider" | "owner" }) {
  return (
    <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={`${inputCls} mb-4 max-w-md`} aria-label="Booking">
      {bookings.map((b) => (
        <option key={b.id} value={b.id}>
          {b.pet?.name} · {who === "provider" ? b.owner?.name : b.provider?.name} · {fmtRange(b.fromDate, b.toDate)} ({statusLabel[b.status]})
        </option>
      ))}
    </select>
  );
}
