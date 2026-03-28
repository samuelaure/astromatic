/**
 * @deprecated REPLACED BY content/postgres.ts (feat/postgres-migration)
 * This file is kept for reference and for the Airtable → PostgreSQL data
 * migration script. Do NOT import from this module in new code.
 * Safe to delete after data cutover is confirmed.
 */
import axios from "axios";
import logger from "../shared/logger.ts";
import { withRetry } from "../shared/retry.ts";
import { ContentFetchError } from "../shared/errors.ts";

// Read Airtable credentials directly from process.env.
// These are NOT in the new typed env schema — this file is deprecated
// and only used by the Airtable → PostgreSQL migration script.
const AIRTABLE_BASE_ID = process.env["AIRTABLE_BASE_ID"] ?? "";
const AIRTABLE_TOKEN = process.env["AIRTABLE_TOKEN"] ?? "";

const AIRTABLE_API_URL = "https://api.airtable.com/v0";

export interface AirtablePayload {
  id: string;
  sequences: Record<string, string>;
  caption: string;
}

/**
 * Fetches the first record with status 'Approved' from Airtable for a specific template
 */
export async function fetchApprovedRecord(
  templateId: string,
  tableId: string,
): Promise<AirtablePayload | null> {
  const url = `${AIRTABLE_API_URL}/${AIRTABLE_BASE_ID}/${tableId}`;

  return withRetry(async () => {
    try {
      logger.info({ templateId }, "Fetching approved records from Airtable...");
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${AIRTABLE_TOKEN}`,
        },
        params: {
          filterByFormula: "{status} = 'Approved'",
          maxRecords: 1,
        },
        timeout: 10000,
      });

      const records = response.data.records;
      if (!records || records.length === 0) {
        logger.info({ templateId }, "No approved records found in Airtable.");
        return null;
      }

      const record = records[0];

      // Define specific types for fields
      interface Fields {
        text_1_hook?: string;
        text_2_problem?: string;
        text_3_solution?: string;
        text_4_action?: string;
        text_2_message?: string;
        caption?: string;
      }
      const fields = record.fields as Fields;

      const sequences: Record<string, string> = templateId.endsWith("-t1")
        ? {
            hook: fields.text_1_hook || "",
            problem: fields.text_2_problem || "",
            solution: fields.text_3_solution || "",
            cta: fields.text_4_action || "",
          }
        : {
            hook: fields.text_1_hook || "",
            message: fields.text_2_message || "",
          };

      return {
        id: record.id,
        sequences,
        caption: fields.caption || "",
      };
    } catch (error: unknown) {
      const err = error as { response?: { data?: unknown }; message?: string };
      throw new ContentFetchError("Failed to fetch from Airtable", {
        templateId,
        err: err.response?.data || err.message || "Unknown error",
      });
    }
  }, "fetchApprovedRecord");
}

/**
 * Updates a record status to 'Processed'
 */
export async function updateRecordToProcessed(
  recordId: string,
  tableId: string,
): Promise<void> {
  const url = `${AIRTABLE_API_URL}/${AIRTABLE_BASE_ID}/${tableId}`;

  return withRetry(async () => {
    try {
      logger.info(
        { recordId, tableId },
        "Updating Airtable record status to Processed...",
      );
      await axios.patch(
        url,
        {
          records: [
            {
              id: recordId,
              fields: {
                status: "Processed",
              },
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${AIRTABLE_TOKEN}`,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        },
      );
      logger.info({ recordId }, "Airtable record updated successfully.");
    } catch (error: unknown) {
      const err = error as { response?: { data?: unknown }; message?: string };
      throw new ContentFetchError("Failed to update Airtable record", {
        recordId,
        err: err.response?.data || err.message || "Unknown error",
      });
    }
  }, "updateRecordToProcessed");
}
