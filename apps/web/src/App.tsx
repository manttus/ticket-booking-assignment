import { useState } from "react";
import durgesh from "./assets/jcole.png";
import { resetDemo } from "./api/client";
import Banner from "./components/Banner";
import Navbar from "./components/Navbar";
import PaddedContainer from "./components/PaddedContainer";
import { BookingForm } from "./features/booking/BookingForm";
import { RaceDemo } from "./features/race/RaceDemo";
import { useTickets } from "./features/tickets/useTickets";

const BUYERS = ["Raymon", "Priyanshu"];

export default function App() {
  const { tickets, error, refresh } = useTickets();
  const [buyer, setBuyer] = useState(BUYERS[0]);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState("");
  const [raceKey, setRaceKey] = useState(0);

  async function reset() {
    setResetting(true);
    setResetError("");
    try {
      await resetDemo();
      await refresh();
      setRaceKey((k) => k + 1);
    } catch (e) {
      setResetError(e instanceof Error ? e.message : "Reset failed");
    } finally {
      setResetting(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl">
      <PaddedContainer>
        <Navbar
          buyers={BUYERS}
          buyer={buyer}
          onBuyerChange={setBuyer}
          onReset={reset}
          resetting={resetting}
        />
        <Banner
          image={durgesh}
          title="J. Cole"
          subtitle="Madison Square Garden"
        />
        {(error || resetError) && (
          <p role="alert" className="alert-danger">
            {error || resetError}
          </p>
        )}
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <BookingForm tickets={tickets} onBooked={refresh} />
          <RaceDemo key={raceKey} tickets={tickets} onDone={refresh} />
        </div>
      </PaddedContainer>
    </main>
  );
}
