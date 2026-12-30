export type Tier = "VIP" | "FRONT_ROW" | "GA";

export interface TicketTier {
  tier: Tier;
  price: number;
  available: number;
}

// max tickets per tier per booking
export const MAX_PER_TIER = 50;

export interface BookingItem {
  tier: Tier;
  quantity: number;
}

export interface BookingRequest {
  items: BookingItem[];
  simulatePaymentFailure?: boolean;
  // only used by the race demo
  demoRace?: boolean;
}

export interface Booking {
  id: string;
  total: number;
}
