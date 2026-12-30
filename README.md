# Concert Ticket Booking

Techkraft Ticketing app using React.js, Express.js with Typescript and PostgreSQL

| Tier              | Price | Starting stock |
| ----------------- | ----- | -------------- |
| VIP               | $100  | 50             |
| Front Row         | $50   | 100            |
| General Admission | $10   | 500            |

## Run it

Needs Docker.

```bash
docker compose up --build
```

Open http://localhost:3000.

## Run for development

Needs Node.js 22, pnpm 10 and PostgreSQL (the command below uses Docker).

```bash
docker run --name tickets-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ticket -p 5432:5432 -d postgres:17
pnpm install
cp .env.example .env
pnpm --filter @ticket/shared build
pnpm --filter @ticket/api db:setup
pnpm dev
```

- Web: http://localhost:5173
- API: http://localhost:3000

`.env`:

```
DATABASE_URL=postgres://postgres:postgres@localhost:5432/ticket
PORT=3000
API_URL=http://localhost:3000
```

## Structure

```
apps/api         Express
apps/web         React (Vite, Tailwind)
packages/shared  Types and limits used by both
scripts/race.mjs Concurrency check
```

## API

| Method | Path          | Notes                             |
| ------ | ------------- | --------------------------------- |
| GET    | /api/tickets  | Tiers, prices, quantities left    |
| POST   | /api/bookings | Needs an `Idempotency-Key` header |

```json
{ "items": [{ "tier": "VIP", "quantity": 2 }], "simulatePaymentFailure": false }
```

Set `simulatePaymentFailure` to `true` to test a failed payment. There is a per-tier limit for each booking (`MAX_PER_TIER` in `packages/shared`).

Responses: `201` booked, `400` invalid, `402` payment failed, `409` not enough tickets.

## Booking flow

![Booking flow for POST /api/bookings](docs/booking-flow.png)

## No double-booking

Checking and subtracting stock is one statement:

```sql
UPDATE ticket_tiers SET available = available - $2
WHERE tier = $1 AND available >= $2 RETURNING price;
```

PostgreSQL locks the row, so competing requests take turns, and the later one re-checks the new stock. Also:

- The whole booking runs in one transaction. A sold-out tier or failed payment rolls everything back.
- Tiers are locked in a fixed order to avoid deadlocks.
- `CHECK (available >= 0)` is a last line of defence.
- A unique idempotency key stops retries and double clicks creating a second booking.

### Verify

With the API running:

```bash
docker exec tickets-db psql -U postgres -d ticket -c "UPDATE ticket_tiers SET available = 1 WHERE tier = 'VIP';"
node scripts/race.mjs
```

Expected: one `201` and nineteen `409`.

## Scaling and availability (design only, not implemented)

### 1. Availability (99.99%)

- Run multiple servers so that if one fails, others can handle requests rerouting the requests to running servers.
- Have a backup database that automatically takes over if the main database fails.
- Monitor the system and take regular backups.

### 2. Scalability (1 million daily users, 50,000 users at once)

- Add more servers as the number of users increases.
- Using load balancing algorithm like round robin which distributes the load
- Use Redis to avoid repeatedly fetching the same ticket information from the database.
- Use a waiting queue when too many users try to book tickets at once.

### 3. Performance (p95 < 500 ms)

- Use database indexes to find ticket information faster.
- Keep booking operations short and avoid unnecessary database calls.
- Caching frequently requested data so that we can obtain it quicker

### 4. Global users

- Use a CDN to load the website faster for users around the world.
- Use one main database to keep ticket availability consistent and prevent overselling.
