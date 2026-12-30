import type { Booking, BookingRequest } from "@ticket/shared";
import { withTransaction } from "../../db/transaction.js";
import { charge } from "../payments/payments.mock.js";
import { BookingError } from "./booking.error.js";
import * as repo from "./booking.repository.js";

// books all the requested tickets or none of them.
// steps:
// 1. create the booking row with the idempotency key
// 2. reserve stock for each tier and save the line items
// 3. charge the total
// 4. save the total and commit
// if any step throws, the transaction rolls back so stock is given back
export function book(request: BookingRequest, key: string): Promise<Booking> {
  return withTransaction(async (client) => {
    // no id means this key was already used, so just return that booking
    // instead of booking again
    const id = await repo.createBooking(client, key);
    if (!id) return repo.findByKey(client, key);

    // sort so locks are always taken in the same order (deadlocks)
    const items = [...request.items].sort((a, b) =>
      a.tier.localeCompare(b.tier),
    );

    let total = 0;
    for (const item of items) {
      // reserve returns the price, or undefined if there isnt enough left
      const price = request.demoRace
        ? await repo.reserveForDemo(client, item)
        : await repo.reserve(client, item);
      if (price === undefined) {
        throw new BookingError(409, `Not enough ${item.tier} tickets`);
      }
      await repo.addItem(client, id, item, price);
      total += price * item.quantity;
    }

    // mock payment, throwing here rolls everything back
    const paid = await charge(total, request.simulatePaymentFailure ?? false);
    if (!paid) throw new BookingError(402, "Payment failed");

    await repo.setTotal(client, id, total);
    return { id, total };
  });
}
