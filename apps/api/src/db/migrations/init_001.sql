CREATE TABLE IF NOT EXISTS ticket_tiers (
  tier      TEXT PRIMARY KEY,
  price     INTEGER NOT NULL,
  available INTEGER NOT NULL CHECK (available >= 0)
);

CREATE TABLE IF NOT EXISTS bookings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT NOT NULL UNIQUE,
  total           INTEGER NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS booking_items (
  booking_id UUID NOT NULL REFERENCES bookings(id),
  tier       TEXT NOT NULL REFERENCES ticket_tiers(tier),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  price      INTEGER NOT NULL,
  PRIMARY KEY (booking_id, tier)
);

INSERT INTO ticket_tiers (tier, price, available) VALUES
  ('VIP', 100, 50),
  ('FRONT_ROW', 50, 100),
  ('GA', 10, 500)
ON CONFLICT (tier) DO NOTHING;