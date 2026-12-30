import { useState } from "react";
import type { Tier, TicketTier } from "@ticket/shared";
import { postBooking } from "../../api/client";
import Alert from "../../components/Alert";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Select from "../../components/Select";
import TicketIcon from "../../components/TicketIcon";

const BUYERS = [
  { name: "Raymon", color: "bg-orange-200 text-orange-900" },
  { name: "Priyanshu", color: "bg-sky-200 text-sky-900" },
];
const NAMES: Record<Tier, string> = {
  VIP: "VIP",
  FRONT_ROW: "Front Row",
  GA: "General Admission",
};

type Result = { status: string; ok?: boolean };
type Run = { log: string[]; results: Result[]; done: boolean };

function Outcome({ results }: { results: Result[] }) {
  const won = BUYERS.filter((_, i) => results[i]?.ok).map((b) => b.name);
  const lost = BUYERS.filter((_, i) => !results[i]?.ok).map((b) => b.name);

  if (won.length === 1)
    return (
      <Alert tone="success" title={`${won[0]} got the ticket`}>
        {`${lost[0]} didn't get it.`}
      </Alert>
    );
  if (won.length === 2)
    return (
      <Alert tone="success" title="Both got a ticket">
        There were enough tickets for both.
      </Alert>
    );
  return (
    <Alert tone="danger" title="Nobody got a ticket">
      None were left.
    </Alert>
  );
}

type Props = { tickets: TicketTier[]; onDone: () => Promise<void> };

// fire two bookings at once to show the row lock
export function RaceDemo({ tickets, onDone }: Props) {
  const [pick, setPick] = useState<Tier | null>(null);
  const [run, setRun] = useState<Run | null>(null);

  const tier = pick ?? tickets.find((t) => t.available > 0)?.tier ?? "VIP";
  const stock = tickets.find((t) => t.tier === tier)?.available ?? 0;
  const sold = run?.results.filter((r) => r.ok).length ?? 0;

  async function race() {
    const start = performance.now();
    const ms = () => `${Math.round(performance.now() - start)} ms`.padStart(7);
    const note = (line: string) =>
      setRun((r) => r && { ...r, log: [...r.log, `${ms()}  ${line}`] });
    const setResult = (i: number, result: Result) =>
      setRun((r) => r && { ...r, results: r.results.with(i, result) });

    setRun({
      log: [],
      results: BUYERS.map(() => ({ status: "Sending..." })),
      done: false,
    });

    // shuffle so it's not always the same buyer winning
    const order = Math.random() < 0.5 ? [0, 1] : [1, 0];
    // both requests go out together with different keys. the api locks the
    // ticket row so the second one waits, then sees the new stock. if only one
    // was left, one buyer gets it and the other gets a 409
    await Promise.all(
      order.map(async (i) => {
        const b = BUYERS[i];
        note(`${b.name} asks for 1 ${NAMES[tier]}`);
        try {
          const res = await postBooking(
            { items: [{ tier, quantity: 1 }], demoRace: true },
            crypto.randomUUID(),
          );
          const status = res.ok ? `Booked ${NAMES[tier]}` : res.error;
          note(`${b.name}: ${status}`);
          setResult(i, { status, ok: res.ok });
        } catch {
          note(`${b.name}: network error`);
          setResult(i, { status: "Network error", ok: false });
        }
      }),
    );

    await onDone();
    setRun((r) => r && { ...r, done: true });
  }

  const running = run !== null && !run.done;

  return (
    <section className="card flex flex-col">
      <h2 className="title">Race condition</h2>
      <p className="mt-1">
        Raymon and Priyanshu book the same ticket at the same moment.
      </p>

      <div className="mt-5 flex items-center gap-3 border-y border-line py-4">
        <span className="grid h-12 w-12 place-items-center rounded-button bg-coral/10 text-coral">
          <TicketIcon className="h-6 w-6" />
        </span>
        <Select
          label="Ticket to race for"
          className="flex-1"
          value={tier}
          disabled={running}
          onChange={(e) => {
            setPick(e.target.value as Tier);
            setRun(null);
          }}
        >
          {tickets.map((t) => (
            <option key={t.tier} value={t.tier}>
              {NAMES[t.tier]}
            </option>
          ))}
        </Select>
        <dl className="flex gap-4 text-center">
          <div>
            <dt className="text-xs text-muted">Left</dt>
            <dd className="text-xl font-extrabold">{stock}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Sold now</dt>
            <dd className="text-xl font-extrabold">
              {sold}
            </dd>
          </div>
        </dl>
      </div>

      <ul>
        {BUYERS.map((b, i) => {
          const r = run?.results[i];
          const color =
            r?.ok === true ? "text-success" : r?.ok === false ? "text-danger" : "text-muted";
          return (
            <li key={b.name} className="flex items-center gap-4 border-b border-line py-3">
              <Avatar
                name={b.name}
                className={`${b.color} ${r?.status === "Sending..." ? "motion-safe:animate-pulse" : ""}`}
              />
              <span className="text-lg font-bold">{b.name}</span>
              <span className={`ml-auto text-right ${color}`}>{r?.status ?? "Ready"}</span>
            </li>
          );
        })}
      </ul>

      <ol aria-live="polite" className="my-4 min-h-28 space-y-1 font-mono text-sm whitespace-pre">
        {run?.log.map((line, i) => (
          <li key={i} className="motion-safe:animate-step-in">
            {line}
          </li>
        ))}
      </ol>

      <div role="status" className="mb-5 empty:hidden">
        {run?.done && <Outcome results={run.results} />}
      </div>

      <Button
        variant="dark"
        className="mt-auto"
        disabled={running}
        onClick={race}
      >
        {running ? "Racing..." : run ? "Run again" : "Run race"}
      </Button>
    </section>
  );
}
