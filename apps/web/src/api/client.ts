import type { Booking, BookingRequest, TicketTier } from "@ticket/shared";

export async function getTickets(): Promise<TicketTier[]> {
  const res = await fetch("/api/tickets");
  if (!res.ok) throw new Error("Could not load tickets");
  return res.json();
}

export async function resetDemo() {
  const res = await fetch("/api/demo/reset", { method: "POST" });
  if (!res.ok) throw new Error((await res.json()).error ?? "Reset failed");
}

// sends the booking with the idempotency key in a header.
// returns ok or the error message from the api instead of throwing,
// only a network failure will throw here
export async function postBooking(request: BookingRequest, key: string) {
  const res = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify(request),
  });
  const data = await res.json();
  return res.ok
    ? { ok: true as const, booking: data as Booking }
    : { ok: false as const, error: String(data.error) };
}
