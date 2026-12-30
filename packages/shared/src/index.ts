export type Tier = "VIP" | "FRONT_ROW" | "GA";

export interface TicketTier {
  tier: Tier;
  price: number;
  available: number;
}
