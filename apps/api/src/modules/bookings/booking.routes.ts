import { Router } from "express";
import { z } from "zod";
import { book } from "./booking.service.js";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        tier: z.enum(["VIP", "FRONT_ROW", "GA"]),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .refine(
      (items) => new Set(items.map((i) => i.tier)).size === items.length,
      "Duplicate tier",
    ),
  simulatePaymentFailure: z.boolean().optional(),
});

export const bookingsRouter = Router();

bookingsRouter.post("/", async (req, res) => {
  const key = req.get("Idempotency-Key");
  const body = bodySchema.safeParse(req.body);

  if (!key || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  res.status(201).json(await book(body.data, key));
});
