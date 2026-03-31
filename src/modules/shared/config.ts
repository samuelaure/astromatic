import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  // PostgreSQL (replaces Airtable)
  DATABASE_URL: z.string().url(),

  // Cloudflare R2 (S3 Compatible)
  R2_ACCESS_KEY_ID: z.string(),
  R2_SECRET_ACCESS_KEY: z.string(),
  R2_ENDPOINT: z.string().url(),
  R2_BUCKET_NAME: z.string(),
  R2_PUBLIC_URL: z.string().url(),

  // OpenAI (used by content-engine)
  OPENAI_API_KEY: z.string(),
  OPENAI_ASSISTANT_ID: z.string(),
  OPENAI_MAFA_ASSISTANT_ID: z.string(),

  // Content Engine — internal API authentication
  API_SECRET: z.string(),

  // Instagram
  IG_TOKEN: z.string(),
  IG_USER_ID: z.string(),
  IG_MAFA_USER_ID: z
    .preprocess((val) => (val === "" ? undefined : val), z.string())
    .default("930658543468811"),

  // Telegram (Optional)
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),

  // Environment
  NODE_ENV: z
    .preprocess(
      (val) => (val === "" ? undefined : val),
      z.enum(["development", "production", "test"]),
    )
    .default("development"),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error("❌ Invalid environment variables:", _env.error.format());
  process.exit(1);
}

export const env = _env.data;
export type Env = z.infer<typeof envSchema>;
