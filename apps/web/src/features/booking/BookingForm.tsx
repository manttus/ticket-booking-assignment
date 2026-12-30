import { useRef, useState } from "react";
import type { Tier, TicketTier } from "@ticket/shared";
import { postBooking } from "../../api/client";

type Props = { tickets: TicketTier[]; onBooked: () => void };

export function BookingForm({ tickets, onBooked }: Props) {
  const [quantities, setQuantities] = useState<Partial<Record<Tier, number>>>(
    {},
  );
  const [fail, setFail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // Reused on retry, so one booking is never saved twice.
  const key = useRef<string>(crypto.randomUUID());

  const items = tickets
    .map((t) => ({ tier: t.tier, quantity: quantities[t.tier] ?? 0 }))
    .filter((i) => i.quantity > 0);
  const total = tickets.reduce(
    (sum, t) => sum + t.price * (quantities[t.tier] ?? 0),
    0,
  );

  async function submit() {
    setBusy(true);
    setMessage("");
    try {
      const result = await postBooking(
        { items, simulatePaymentFailure: fail },
        key.current,
      );
      if (result.ok) {
        setMessage(`Booked! Total $${result.booking.total}`);
        setQuantities({});
        key.current = crypto.randomUUID();
      } else {
        setMessage(result.error);
      }
      onBooked();
    } catch {
      setMessage("Network problem. Press Book to retry safely.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Book tickets</h2>
      {tickets.map((t) => (
        <label key={t.tier} className="row">
          <span>
            {t.tier} (${t.price}), {t.available} left
          </span>
          <input
            type="number"
            min={0}
            max={10}
            value={quantities[t.tier] ?? 0}
            onChange={(e) => {
              setQuantities({
                ...quantities,
                [t.tier]: Number(e.target.value),
              });
              key.current = crypto.randomUUID();
            }}
          />
        </label>
      ))}
      <label>
        <input
          type="checkbox"
          checked={fail}
          onChange={(e) => setFail(e.target.checked)}
        />
        Simulate payment failure
      </label>
      <p>
        <strong>Total: ${total}</strong>
      </p>
      <button onClick={submit} disabled={busy || items.length === 0}>
        {busy ? "Booking..." : "Book"}
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
