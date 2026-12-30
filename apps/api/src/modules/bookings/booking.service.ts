import type { Booking, BookingRequest } from "@ticket/shared";
import { withTransaction } from "../../db/transaction.js";
import { charge } from "../payments/payments.mock.js";
import { BookingError } from "./booking.error.js";
import * as repo from "./booking.repository.js";

export function book(request: BookingRequest, key: string): Promise<Booking> {
  return withTransaction(async (client) => {
    const id = await repo.createBooking(client, key);
    if (!id) return repo.findByKey(client, key);

    // Always lock tiers in the same order to avoid deadlocks.
    const items = [...request.items].sort((a, b) =>
      a.tier.localeCompare(b.tier),
    );

    let total = 0;
    for (const item of items) {
      const price = await repo.reserve(client, item);
      if (price === undefined) {
        throw new BookingError(409, `Not enough ${item.tier} tickets`);
      }
      await repo.addItem(client, id, item, price);
      total += price * item.quantity;
    }

    // The fake payment is instant. A failure undoes the whole booking.
    const paid = await charge(total, request.simulatePaymentFailure ?? false);
    if (!paid) throw new BookingError(402, "Payment failed");

    await repo.setTotal(client, id, total);
    return { id, total };
  });
}
