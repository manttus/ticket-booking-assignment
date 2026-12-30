import type { PoolClient } from "pg";
import type { Booking, BookingItem } from "@ticket/shared";

// A repeated key inserts nothing. A simultaneous one waits for the first to finish.
export async function createBooking(client: PoolClient, key: string) {
  const result = await client.query<{ id: string }>(
    `INSERT INTO bookings (idempotency_key, total) VALUES ($1, 0)
     ON CONFLICT (idempotency_key) DO NOTHING RETURNING id`,
    [key],
  );
  return result.rows[0]?.id;
}

export async function findByKey(client: PoolClient, key: string) {
  const result = await client.query<Booking>(
    "SELECT id, total FROM bookings WHERE idempotency_key = $1",
    [key],
  );
  return result.rows[0]!;
}

// NO DOUBLE-BOOKING: check and subtract in one statement.
// Postgres locks the row, so competing requests take turns.
export async function reserve(client: PoolClient, item: BookingItem) {
  const result = await client.query<{ price: number }>(
    `UPDATE ticket_tiers SET available = available - $2
     WHERE tier = $1 AND available >= $2 RETURNING price`,
    [item.tier, item.quantity],
  );
  return result.rows[0]?.price;
}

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
