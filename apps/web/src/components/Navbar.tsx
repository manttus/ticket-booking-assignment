import Button from "./Button";
import TicketIcon from "./TicketIcon";

type Props = {
  buyers: string[];
  buyer: string;
  onBuyerChange: (buyer: string) => void;
  onReset: () => void;
  resetting: boolean;
};

export default function Navbar({
  buyers,
  buyer,
  onBuyerChange,
  onReset,
  resetting,
}: Props) {
  return (
    <nav className="flex items-center justify-between gap-3">
      <h1 className="flex items-center gap-3 text-3xl font-extrabold">
        <TicketIcon className="h-9 w-9  text-coral-dark" />
        Techkraft Ticketing
      </h1>
      <div className="flex items-center gap-3">
        <Button
          className="px-4 py-2 text-base"
          disabled={resetting}
          onClick={onReset}
        >
          {resetting ? "Resetting..." : "Reset stock"}
        </Button>
        <label className="rounded-full border border-line px-4 py-2">
          Booking as:{" "}
          <select
            className="cursor-pointer bg-transparent font-semibold outline-none"
            value={buyer}
            onChange={(e) => onBuyerChange(e.target.value)}
          >
            {buyers.map((buy) => (
              <option key={buy}>{buy}</option>
            ))}
          </select>
        </label>
      </div>
    </nav>
  );
}
