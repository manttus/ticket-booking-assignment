import { useRef, useState } from "react";
import { MAX_PER_TIER, type Tier, type TicketTier } from "@ticket/shared";
import { postBooking } from "../../api/client";
import Button from "../../components/Button";
import QuantityStepper from "../../components/QuantityStepper";
import TicketIcon from "../../components/TicketIcon";

const NAMES: Record<Tier, string> = {
  VIP: "VIP",
  FRONT_ROW: "Front Row",
  GA: "General Admission",
};

type Props = { tickets: TicketTier[]; onBooked: () => void };

export function BookingForm({ tickets, onBooked }: Props) {
  const [quantities, setQuantities] = useState<Partial<Record<Tier, number>>>(
    {},
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // one key per booking attempt. if the request fails because of the network
  // we keep the same key, so pressing book again cant create a second booking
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
      const result = await postBooking({ items }, key.current);
      if (result.ok) {
        setMessage(`Booked! Total $${result.booking.total}`);
        setQuantities({});
        // booked, so the next booking needs a fresh key
        key.current = crypto.randomUUID();
      } else {
        setMessage(result.error);
      }
      // reload stock either way so the numbers on screen are current
      onBooked();
    } catch {
      setMessage("Network problem. Press Book to retry safely.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card flex flex-col">
      <h2 className="title">Choose your tickets</h2>

      <ul className="mt-4">
        {tickets.map((t) => (
          <li
            key={t.tier}
            className="flex items-center gap-4 border-b border-line py-4"
          >
            <span className="grid h-14 w-14 place-items-center rounded-button bg-coral/10 text-coral">
              <TicketIcon className="h-7 w-7" />
            </span>
            <div className="flex-1">
              <p className="text-lg font-bold">{NAMES[t.tier]}</p>
              <p className="text-muted">{t.available} left</p>
            </div>
            <span className="text-xl font-extrabold">${t.price}</span>
            <QuantityStepper
              label={NAMES[t.tier]}
              value={quantities[t.tier] ?? 0}
              max={Math.min(MAX_PER_TIER, t.available)}
              onChange={(n) => {
                // different tickets means a different booking, new key
                setQuantities({ ...quantities, [t.tier]: n });
                key.current = crypto.randomUUID();
              }}
            />
          </li>
        ))}
      </ul>

      <p className="flex justify-between py-5 text-2xl font-extrabold">
        <span>Total</span>
        <span>${total}</span>
      </p>

      <Button
        variant="primary"
        className="mt-auto"
        onClick={submit}
        disabled={busy || items.length === 0}
      >
        {busy ? "Booking..." : "Book tickets"}
      </Button>
      <p role="status" className="mt-3 text-center text-muted empty:hidden">
        {message}
      </p>
    </section>
  );
}
