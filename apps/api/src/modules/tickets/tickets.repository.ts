import type { TicketTier } from "@ticket/shared";
import { pool } from "../../db/pool.js";

export async function findAllTiers() {
  const result = await pool.query<TicketTier>(
    "SELECT tier, price, available FROM ticket_tiers ORDER BY price DESC",
  );
  return result.rows;
}
