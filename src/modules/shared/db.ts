import pg from "pg";
import { env } from "./config.ts";
import logger from "./logger.ts";

const { Pool } = pg;

// Singleton pool — shared across the entire astromatic engine and content-engine
const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on("error", (err) => {
  logger.error({ err }, "Unexpected idle client error in PostgreSQL pool.");
});

export { pool };
