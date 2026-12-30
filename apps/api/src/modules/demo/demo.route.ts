import { Router } from "express";
import { withTransaction } from "../../db/transaction.js";

export const demoRouter = Router();

demoRouter.post("/reset", async (_req, res) => {
  await withTransaction(async (client) => {
    await client.query("DELETE FROM booking_items");
    await client.query("DELETE FROM bookings");
    await client.query(
      `UPDATE ticket_tiers t SET available = s.available
       FROM (VALUES ('VIP', 50), ('FRONT_ROW', 100), ('GA', 500)) AS s(tier, available)
       WHERE t.tier = s.tier`,
    );
  });
  res.status(204).end();
});
