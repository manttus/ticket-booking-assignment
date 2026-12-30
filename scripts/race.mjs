const API_URL = process.env.API_URL ?? "http://localhost:3000";

const requests = Array.from({ length: 20 }, () =>
  fetch(`${API_URL}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ items: [{ tier: "VIP", quantity: 1 }] }),
  }).then((res) => res.status),
);

console.log(await Promise.all(requests));

