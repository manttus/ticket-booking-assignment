import type { PoolClient } from "pg";
import type { Booking, BookingItem } from "@ticket/shared";

// same key twice means no insert, returns undefined
export async function createBooking(client: PoolClient, key: string) {
  const result = await client.query<{ id: string }>(
    `INSERT INTO bookings (idempotency_key, total) VALUES ($1, 0)
     ON CONFLICT (idempotency_key) DO NOTHING RETURNING id`,
    [key],
  );
  return result.rows[0]?.id;
}

// used when a retry comes in with a key we already have
export async function findByKey(client: PoolClient, key: string) {
  const result = await client.query<Booking>(
    "SELECT id, total FROM bookings WHERE idempotency_key = $1",
    [key],
  );
  return result.rows[0]!;
}

// single atomic update so two requests can't oversell
export async function reserve(client: PoolClient, item: BookingItem) {
  const result = await client.query<{ price: number }>(
    `UPDATE ticket_tiers SET available = available - $2
     WHERE tier = $1 AND available >= $2 RETURNING price`,
    [item.tier, item.quantity],
  );
  return result.rows[0]?.price;
}

const DEMO_PAUSE_MS = 500;
// race demo: lock and delay so the second request has to wait
export async function reserveForDemo(client: PoolClient, item: BookingItem) {
  const read = await client.query<{ available: number; price: number }>(
    "SELECT available, price FROM ticket_tiers WHERE tier = $1 FOR UPDATE",
    [item.tier],
  );
  const row = read.rows[0];
  if (!row || row.available < item.quantity) return undefined;

  await new Promise((resolve) => setTimeout(resolve, DEMO_PAUSE_MS));
  await client.query(
    "UPDATE ticket_tiers SET available = $2 WHERE tier = $1",
    [item.tier, row.available - item.quantity],
  );
  return row.price;
}

// one row per tier, price is stored so later price changes dont affect it
export async function addItem(
  client: PoolClient,
  bookingId: string,
  item: BookingItem,
  price: number,
) {
  await client.query(
    "INSERT INTO booking_items (booking_id, tier, quantity, price) VALUES ($1, $2, $3, $4)",
    [bookingId, item.tier, item.quantity, price],
  );
}

export async function setTotal(client: PoolClient, id: string, total: number) {
  await client.query("UPDATE bookings SET total = $2 WHERE id = $1", [
    id,
    total,
  ]);
}
