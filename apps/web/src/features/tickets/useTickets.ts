import { useCallback, useEffect, useState } from "react";
import type { TicketTier } from "@ticket/shared";
import { getTickets } from "../../api/client";

export function useTickets() {
  const [tickets, setTickets] = useState<TicketTier[]>([]);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setTickets(await getTickets());
      setError("");
    } catch {
      setError("Could not load tickets");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { tickets, error, refresh };
}
