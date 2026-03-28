import { pool } from "../shared/db.ts";
import logger from "../shared/logger.ts";
import { withRetry } from "../shared/retry.ts";
import { ContentFetchError } from "../shared/errors.ts";

/**
 * Canonical payload passed from the content layer to the pipeline.
 * Replaces AirtablePayload — interface is structurally identical to keep
 * blast radius minimal in PipelineService.
 */
export interface ContentPayload {
  id: string;
  sequences: Record<string, string>;
  caption: string;
}

// ---------------------------------------------------------------------------
// Internal row type returned from PostgreSQL
// ---------------------------------------------------------------------------
interface ContentItemRow {
  id: string;
  template: string;
  text_1_hook: string | null;
  text_2_problem: string | null;
  text_3_solution: string | null;
  text_4_action: string | null;
  text_2_message: string | null;
  caption: string;
}

function mapRowToPayload(
  row: ContentItemRow,
  templateId: string,
): ContentPayload {
  const sequences: Record<string, string> = templateId.endsWith("-t1")
    ? {
        hook: row.text_1_hook ?? "",
        problem: row.text_2_problem ?? "",
        solution: row.text_3_solution ?? "",
        cta: row.text_4_action ?? "",
      }
    : {
        hook: row.text_1_hook ?? "",
        message: row.text_2_message ?? "",
      };

  return {
    id: row.id,
    sequences,
    caption: row.caption,
  };
}

/**
 * Fetches the oldest 'approved' content item for the given template.
 * Replaces fetchApprovedRecord() from content/airtable.ts.
 */
export async function fetchApprovedRecord(
  templateId: string,
): Promise<ContentPayload | null> {
  return withRetry(async () => {
    try {
      logger.info(
        { templateId },
        "Fetching approved record from PostgreSQL...",
      );
      const result = await pool.query<ContentItemRow>(
        `SELECT id, template,
                text_1_hook, text_2_problem, text_3_solution, text_4_action,
                text_2_message, caption
         FROM content_items
         WHERE status = 'approved'
           AND template = $1
         ORDER BY created_at ASC
         LIMIT 1`,
        [templateId],
      );

      if (result.rows.length === 0) {
        logger.info({ templateId }, "No approved records found in PostgreSQL.");
        return null;
      }

      return mapRowToPayload(result.rows[0], templateId);
    } catch (error: unknown) {
      const err = error instanceof Error ? error : new Error(String(error));
      throw new ContentFetchError("Failed to fetch content from PostgreSQL", {
        templateId,
        err: err.message,
      });
    }
  }, "fetchApprovedRecord");
}

/**
 * Marks a content item as 'processed' after the pipeline has rendered it.
 * Replaces updateRecordToProcessed() from content/airtable.ts.
 */
export async function updateRecordToProcessed(id: string): Promise<void> {
  return withRetry(async () => {
    try {
      logger.info({ id }, "Marking content item as processed in PostgreSQL...");
      await pool.query(
        `UPDATE content_items
         SET status = 'processed', updated_at = now()
         WHERE id = $1`,
        [id],
      );
      logger.info({ id }, "Content item marked as processed.");
    } catch (error: unknown) {
      const err = error instanceof Error ? error : new Error(String(error));
      throw new ContentFetchError(
        "Failed to update content item status in PostgreSQL",
        { id, err: err.message },
      );
    }
  }, "updateRecordToProcessed");
}
