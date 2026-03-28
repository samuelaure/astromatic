import { pool } from "./db.ts";
import logger from "../shared/logger.ts";

export type HookTemplate = "asfa-t1" | "asfa-t2" | "mafa-t1" | "mafa-t2";

export type HookAccount = "@AstrologiaFamiliar" | "@ManualFamiliar";

export interface Hook {
  id: string;
  text: string;
  status: "approved" | "processed";
  template: HookTemplate;
  account: HookAccount;
  created_at: Date;
}

/**
 * Returns the oldest 'approved' hook for the given account, or null.
 * Equivalent to the Airtable "ActionSearchRecords" step in Make.com.
 */
export async function findApprovedHook(
  account: HookAccount,
): Promise<Hook | null> {
  const result = await pool.query<Hook>(
    `SELECT id, text, status, template, account, created_at
     FROM hooks
     WHERE account = $1 AND status = 'approved'
     ORDER BY created_at ASC
     LIMIT 1`,
    [account],
  );
  return result.rows[0] ?? null;
}

/**
 * Bulk-inserts new hooks. Alternates templates T1/T2 to mirror Make.com behaviour.
 * ideas[0] → T1, ideas[1] → T2, ideas[2] → T1, etc.
 */
export async function bulkInsertHooks(
  ideas: string[],
  account: HookAccount,
  brandPrefix: "asfa" | "mafa",
): Promise<void> {
  if (ideas.length === 0) return;

  const placeholders = ideas
    .map(
      (_, i) => `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`,
    )
    .join(", ");

  const values: string[] = [];
  for (let i = 0; i < ideas.length; i++) {
    const template: HookTemplate =
      i % 2 === 0 ? `${brandPrefix}-t1` : `${brandPrefix}-t2`;
    values.push(ideas[i], "approved", template, account);
  }

  await pool.query(
    `INSERT INTO hooks (text, status, template, account) VALUES ${placeholders}`,
    values,
  );

  logger.info(
    { count: ideas.length, account, brandPrefix },
    "[hook.repository] Bulk-inserted new hooks.",
  );
}

/**
 * Marks a hook as processed. Called after content has been generated from it.
 */
export async function markHookProcessed(hookId: string): Promise<void> {
  await pool.query(
    `UPDATE hooks SET status = 'processed', updated_at = now() WHERE id = $1`,
    [hookId],
  );
  logger.info({ hookId }, "[hook.repository] Hook marked as processed.");
}
