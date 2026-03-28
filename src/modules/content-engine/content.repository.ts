import { pool } from "./db.ts";
import logger from "../shared/logger.ts";
import type { HookTemplate } from "./hook.repository.ts";

export interface NewContentItem {
  hookId: string;
  template: HookTemplate;
  // T1 fields
  text1Hook?: string;
  text2Problem?: string;
  text3Solution?: string;
  text4Action?: string;
  // T2 fields (text1Hook shared)
  text2Message?: string;
  // Shared
  caption: string;
}

/**
 * Inserts a generated content item into the database.
 * Equivalent to the Airtable "ActionCreateRecord" step in Make.com.
 */
export async function createContentItem(item: NewContentItem): Promise<string> {
  const result = await pool.query<{ id: string }>(
    `INSERT INTO content_items
       (hook_id, template,
        text_1_hook, text_2_problem, text_3_solution, text_4_action,
        text_2_message, caption, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'approved')
     RETURNING id`,
    [
      item.hookId,
      item.template,
      item.text1Hook ?? null,
      item.text2Problem ?? null,
      item.text3Solution ?? null,
      item.text4Action ?? null,
      item.text2Message ?? null,
      item.caption,
    ],
  );

  const id = result.rows[0].id;
  logger.info(
    { id, template: item.template },
    "[content.repository] Content item created.",
  );
  return id;
}
