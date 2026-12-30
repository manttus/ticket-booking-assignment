import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";

import { ticketsRouter } from "./modules/tickets/tickets.route.js";
import { bookingsRouter } from "./modules/bookings/booking.routes.js";
import { BookingError } from "./modules/bookings/booking.error.js";
import { demoRouter } from "./modules/demo/demo.route.js";

export const app = express();
app.use(express.json());
// serves the built react app, used when running in docker
app.use(express.static(new URL("../../web/dist", import.meta.url).pathname));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/tickets", ticketsRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/demo", demoRouter);

app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  if (error instanceof BookingError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Something went wrong" });
});
