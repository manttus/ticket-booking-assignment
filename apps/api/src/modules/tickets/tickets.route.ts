import { Router } from "express";
import { listTickets } from "./tickets.service.js";

export const ticketsRouter = Router();

ticketsRouter.get("/", async (req, res) => {
  res.json(await listTickets());
});
