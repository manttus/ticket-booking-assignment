import express from "express";
import { ticketsRouter } from "./modules/tickets/tickets.route.js";

export const app = express();
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/tickets", ticketsRouter);
