import { Router } from "express";
import { z } from "zod";
import { MAX_PER_TIER } from "@ticket/shared";
import { book } from "./booking.service.js";

// booking request schema each tier can only appear once
// and quantity is capped per tier and any wrong value gets 400
const bodySchema = z.object({
  items: z
    .array(
      z.object({
        tier: z.enum(["VIP", "FRONT_ROW", "GA"]),
        quantity: z.number().int().min(1).max(MAX_PER_TIER),
      }),
    )
    .min(1)
    .refine(
      (items) => new Set(items.map((i) => i.tier)).size === items.length,
      "Duplicate tier",
    ),
  simulatePaymentFailure: z.boolean().optional(),
  demoRace: z.boolean().optional(),
});

export const bookingsRouter = Router();

// POST /api/bookings
// flow: check the idempotency key and body here, then the service does the
// actual booking inside one transaction. errors thrown from the service
// (409 sold out, 402 payment failed) are turned into json by the error
// handler in app.ts
bookingsRouter.post("/", async (req, res) => {
  // the client sends a unique key per booking attempt so retries are safe
  const key = req.get("Idempotency-Key");
  const body = bodySchema.safeParse(req.body);

  if (!key || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  res.status(201).json(await book(body.data, key));
});
