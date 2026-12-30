import express from "express";
import { env } from "./config/env.js";

const app = express();

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(env.PORT, () => console.log(`Server started at ${env.PORT}`));
