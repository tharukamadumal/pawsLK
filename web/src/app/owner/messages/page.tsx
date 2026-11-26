"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import BookingPicker from "@/components/BookingPicker";
import Chat from "@/components/Chat";
import { PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { Booking } from "@/lib/data";
import { useApi } from "@/lib/useApi";

function Inner() {
  const { user } = useAuth();
  const wanted = useSearchParams().get("booking") ?? undefined;
  const { data = [], loading } = useApi<Booking[]>("/bookings");
  const bookings = data.filter((b) => b.status !== "declined");
  const [picked, setPicked] = useState<string>();
  const id = picked ?? (bookings.some((b) => b.id === wanted) ? wanted : bookings[0]?.id);
  const current = bookings.find((b) => b.id === id);

  return (
    <>
      <PageTitle title="Messages" sub={current ? `${current.provider?.name} · ${current.pet?.name}'s stay` : "Chat with your caregiver"} />
      {!loading && !bookings.length && <p className="text-sm text-gray-500">Messages open once you have a booking.</p>}
      {current && user && (
        <>
          <BookingPicker bookings={bookings} value={id} onChange={setPicked} who="owner" />
          <Chat key={id} bookingId={current.id} myId={user.id} />
        </>
      )}
    </>
  );
}

export default function Messages() { return <Suspense><Inner /></Suspense>; }
