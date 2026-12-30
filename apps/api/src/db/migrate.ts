import { readFile } from "node:fs/promises";
import { pool } from "./pool.js";

const sql = await readFile(
  new URL("./migrations/init_001.sql", import.meta.url),
  "utf8",
);

await pool.query(sql);
await pool.end();
console.log("Database ready to work");
