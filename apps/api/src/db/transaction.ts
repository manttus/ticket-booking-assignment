import type { PoolClient } from "pg";
import { pool } from "./pool.js";

// runs the callback inside BEGIN / COMMIT on one connection.
// if it throws we ROLLBACK, so nothing half done is ever saved.
// the connection always goes back to the pool at the end
export async function withTransaction<T>(
  work: (client: PoolClient) => Promise<T>,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
