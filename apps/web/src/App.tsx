import { BookingForm } from "./features/booking/BookingForm";
import { useTickets } from "./features/tickets/useTickets";

export default function App() {
  const { tickets, error, refresh } = useTickets();

  return (
    <main>
      <h1>Concert Tickets</h1>
      {error && <p role="alert">{error}</p>}
      <BookingForm tickets={tickets} onBooked={refresh} />
    </main>
  );
}
