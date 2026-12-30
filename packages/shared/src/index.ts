export type Tier = "VIP" | "FRONT_ROW" | "GA";

export interface TicketTier {
  tier: Tier;
  price: number;
  available: number;
}

export interface BookingItem {
  tier: Tier;
  quantity: number;
}

export interface BookingRequest {
  items: BookingItem[];
  simulatePaymentFailure?: boolean;
}

export interface Booking {
  id: string;
  total: number;
}
