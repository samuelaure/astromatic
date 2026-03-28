import pg from "pg";
import logger from "../shared/logger.ts";

const { Pool } = pg;

const DATABASE_URL = process.env["DATABASE_URL"];

if (!DATABASE_URL) {
  logger.error("DATABASE_URL is not set. Content-engine cannot start.");
  process.exit(1);
}

/**
 * Dedicated PostgreSQL pool for the content-engine microservice.
 * Kept separate from the main engine's pool to allow independent scaling.
 */
export const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on("error", (err) => {
  logger.error({ err }, "[content-engine] Unexpected PG pool error.");
});
