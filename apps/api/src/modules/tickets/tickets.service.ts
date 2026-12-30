import { findAllTiers } from "./tickets.repository.js";

export function listTickets() {
  return findAllTiers();
}
