"use client";
import { useState } from "react";
import BookingPicker from "@/components/BookingPicker";
import Chat from "@/components/Chat";
import { PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { Booking } from "@/lib/data";
import { useApi } from "@/lib/useApi";

export default function ProviderMessages() {
  const { user } = useAuth();
  const { data = [], loading } = useApi<Booking[]>("/bookings");
  const bookings = data.filter((b) => b.status !== "declined");
  const [picked, setPicked] = useState<string>();
  const id = picked ?? bookings[0]?.id;
  const current = bookings.find((b) => b.id === id);

  return (
    <>
      <PageTitle title="Messages" sub={current ? `${current.owner?.name} · ${current.pet?.name}'s stay` : "Chat with pet owners"} />
      {!loading && !bookings.length && <p className="text-sm text-gray-500">Messages open once you have a booking request.</p>}
      {current && user && (
        <>
          <BookingPicker bookings={bookings} value={id} onChange={setPicked} who="provider" />
          <Chat key={id} bookingId={current.id} myId={user.id} />
        </>
      )}
    </>
  );
}
