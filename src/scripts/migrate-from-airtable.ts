/**
 * migrate-from-airtable.ts
 *
 * One-shot migration script: transfers historical Airtable data → PostgreSQL.
 *
 * Usage:
 *   npx tsx src/scripts/migrate-from-airtable.ts [--dry-run]
 *
 * Required environment variables (still in .env during migration window):
 *   AIRTABLE_TOKEN, AIRTABLE_BASE_ID
 *   AIRTABLE_ASFA_T1_TABLE_ID, AIRTABLE_ASFA_T2_TABLE_ID
 *   AIRTABLE_MAFA_T1_TABLE_ID, AIRTABLE_MAFA_T2_TABLE_ID
 *   DATABASE_URL
 *
 * Output:
 *   Prints a JSON migration report to stdout.
 *   Exits 0 on success, 1 on failure.
 */
import axios from "axios";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const DRY_RUN = process.argv.includes("--dry-run");

const AIRTABLE_TOKEN = process.env["AIRTABLE_TOKEN"] ?? "";
const AIRTABLE_BASE_ID = process.env["AIRTABLE_BASE_ID"] ?? "";
const DATABASE_URL = process.env["DATABASE_URL"] ?? "";

const TABLE_IDS = {
  hooks: process.env["AIRTABLE_HOOKS_TABLE_ID"] ?? "tblqzHXRROOdTKJCH",
  "asfa-t1": process.env["AIRTABLE_ASFA_T1_TABLE_ID"] ?? "tblC7lVTkY0ftzNoS",
  "asfa-t2": process.env["AIRTABLE_ASFA_T2_TABLE_ID"] ?? "tblkTYpwfm3aLzKER",
  "mafa-t1": process.env["AIRTABLE_MAFA_T1_TABLE_ID"] ?? "tbl5Pry2tfD6ducvM",
  "mafa-t2": process.env["AIRTABLE_MAFA_T2_TABLE_ID"] ?? "tblWyzOMj8VeCD1Qi",
} as const;

if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID || !DATABASE_URL) {
  console.error(
    "❌ Missing required env: AIRTABLE_TOKEN, AIRTABLE_BASE_ID, DATABASE_URL",
  );
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface AirtableHookRecord {
  id: string;
  fields: {
    Hooks?: string;
    Status?: string;
    Template?: string;
    Accounts?: string;
    CreatedAt?: string;
  };
}

interface AirtableContentRecord {
  id: string;
  fields: {
    text_1_hook?: string;
    text_2_problem?: string;
    text_3_solution?: string;
    text_4_action?: string;
    text_2_message?: string;
    caption?: string;
    status?: string;
    "LINK Hook"?: string[];
    "Link Hooks"?: string[];
  };
}

type ContentTableKey = "asfa-t1" | "asfa-t2" | "mafa-t1" | "mafa-t2";

// ---------------------------------------------------------------------------
// Airtable helpers
// ---------------------------------------------------------------------------
async function fetchAllRecords<T>(tableId: string): Promise<T[]> {
  const records: T[] = [];
  let offset: string | undefined;

  do {
    const response = await axios.get<{
      records: T[];
      offset?: string;
    }>(`https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${tableId}`, {
      headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
      params: {
        ...(offset ? { offset } : {}),
        pageSize: 100,
      },
    });
    records.push(...response.data.records);
    offset = response.data.offset;
  } while (offset);

  return records;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
interface MigrationReport {
  dryRun: boolean;
  hooks: { fetched: number; inserted: number; skipped: number };
  content: Record<
    ContentTableKey,
    { fetched: number; inserted: number; skipped: number }
  >;
  errors: string[];
}

async function migrate(): Promise<void> {
  console.log(
    `🚀 Starting Airtable → PostgreSQL migration${DRY_RUN ? " (DRY RUN)" : ""}...`,
  );

  const pool = new Pool({ connectionString: DATABASE_URL });
  const client = await pool.connect();

  const report: MigrationReport = {
    dryRun: DRY_RUN,
    hooks: { fetched: 0, inserted: 0, skipped: 0 },
    content: {
      "asfa-t1": { fetched: 0, inserted: 0, skipped: 0 },
      "asfa-t2": { fetched: 0, inserted: 0, skipped: 0 },
      "mafa-t1": { fetched: 0, inserted: 0, skipped: 0 },
      "mafa-t2": { fetched: 0, inserted: 0, skipped: 0 },
    },
    errors: [],
  };

  // Map: airtable hook record id → postgres uuid (for FK resolution)
  const hookIdMap = new Map<string, string>();

  try {
    await client.query("BEGIN");

    // -------------------------------------------------------------------------
    // 1. Migrate Hooks table
    // -------------------------------------------------------------------------
    console.log("\n📋 Fetching hooks from Airtable...");
    const airtableHooks = await fetchAllRecords<AirtableHookRecord>(
      TABLE_IDS.hooks,
    );
    report.hooks.fetched = airtableHooks.length;
    console.log(`   Found ${airtableHooks.length} hooks.`);

    for (const record of airtableHooks) {
      const { fields } = record;
      const text = fields.Hooks?.trim();
      const status = (fields.Status ?? "approved").toLowerCase();
      const template = (fields.Template ?? "asfa-t1").toLowerCase();
      const account = fields.Accounts ?? "@AstrologiaFamiliar";
      const createdAt = fields.CreatedAt ?? new Date().toISOString();

      if (!text) {
        report.hooks.skipped++;
        report.errors.push(`Hook ${record.id}: empty text — skipped.`);
        continue;
      }

      // Validate enum values
      const validTemplates = new Set([
        "asfa-t1",
        "asfa-t2",
        "mafa-t1",
        "mafa-t2",
      ]);
      const validAccounts = new Set(["@AstrologiaFamiliar", "@ManualFamiliar"]);
      const validStatuses = new Set(["approved", "processed"]);

      if (
        !validTemplates.has(template) ||
        !validAccounts.has(account) ||
        !validStatuses.has(status)
      ) {
        report.hooks.skipped++;
        report.errors.push(
          `Hook ${record.id}: invalid enum value (template=${template}, account=${account}, status=${status}) — skipped.`,
        );
        continue;
      }

      if (!DRY_RUN) {
        const result = await client.query<{ id: string }>(
          `INSERT INTO hooks (text, status, template, account, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $5)
           RETURNING id`,
          [text, status, template, account, createdAt],
        );
        hookIdMap.set(record.id, result.rows[0].id);
      } else {
        // In dry run, use a fake mapping for FK resolution testing
        hookIdMap.set(record.id, `dry-run-${record.id}`);
      }

      report.hooks.inserted++;
    }

    // -------------------------------------------------------------------------
    // 2. Migrate content tables
    // -------------------------------------------------------------------------
    const contentTables: ContentTableKey[] = [
      "asfa-t1",
      "asfa-t2",
      "mafa-t1",
      "mafa-t2",
    ];

    for (const tableKey of contentTables) {
      console.log(`\n📋 Fetching ${tableKey} content from Airtable...`);
      const records = await fetchAllRecords<AirtableContentRecord>(
        TABLE_IDS[tableKey],
      );
      report.content[tableKey].fetched = records.length;
      console.log(`   Found ${records.length} records.`);

      for (const record of records) {
        const { fields } = record;

        // Resolve FK — use first linked hook ID if available
        const linkedHookIds = fields["LINK Hook"] ?? fields["Link Hooks"] ?? [];
        const airtableHookId = linkedHookIds[0] ?? null;
        let pgHookId: string | null = null;

        if (airtableHookId) {
          pgHookId = hookIdMap.get(airtableHookId) ?? null;
          if (!pgHookId) {
            report.content[tableKey].skipped++;
            report.errors.push(
              `Content ${record.id} (${tableKey}): linked hook ${airtableHookId} not found in PG map — skipped.`,
            );
            continue;
          }
        } else {
          // No FK — we still insert but with NULL hook_id (schema allows NOT NULL, skip)
          report.content[tableKey].skipped++;
          report.errors.push(
            `Content ${record.id} (${tableKey}): no linked hook ID — skipped.`,
          );
          continue;
        }

        const caption = fields.caption?.trim() ?? "";
        const status = (fields.status ?? "approved").toLowerCase();

        if (!caption) {
          report.content[tableKey].skipped++;
          report.errors.push(
            `Content ${record.id} (${tableKey}): empty caption — skipped.`,
          );
          continue;
        }

        if (!DRY_RUN) {
          await client.query(
            `INSERT INTO content_items
               (hook_id, template,
                text_1_hook, text_2_problem, text_3_solution, text_4_action,
                text_2_message, caption, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              pgHookId,
              tableKey,
              fields.text_1_hook ?? null,
              fields.text_2_problem ?? null,
              fields.text_3_solution ?? null,
              fields.text_4_action ?? null,
              fields.text_2_message ?? null,
              caption,
              status,
            ],
          );
        }

        report.content[tableKey].inserted++;
      }
    }

    if (!DRY_RUN) {
      await client.query("COMMIT");
      console.log("\n✅ Transaction committed.");
    } else {
      await client.query("ROLLBACK");
      console.log("\n⚠️  Dry run — transaction rolled back (no data written).");
    }
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    const message = err instanceof Error ? err.message : String(err);
    report.errors.push(`FATAL: ${message}`);
    console.error("\n❌ Migration failed. Transaction rolled back.", err);
  } finally {
    client.release();
    await pool.end();
  }

  // ---------------------------------------------------------------------------
  // Print report
  // ---------------------------------------------------------------------------
  console.log("\n📊 Migration Report:");
  console.log(JSON.stringify(report, null, 2));

  if (report.errors.length > 0) {
    console.warn(
      `\n⚠️  ${report.errors.length} issue(s) encountered. Review the report above.`,
    );
  }

  const hasFatal = report.errors.some((e) => e.startsWith("FATAL"));
  process.exit(hasFatal ? 1 : 0);
}

migrate();
