import { env } from "../shared/config.ts";
import logger from "../shared/logger.ts";
import {
  findApprovedHook,
  bulkInsertHooks,
  markHookProcessed,
  type HookAccount,
} from "./hook.repository.ts";
import { createContentItem } from "./content.repository.ts";
import {
  generateHooks,
  generateContentT1,
  generateContentT2,
} from "./openai.service.ts";

export type Brand = "asfa" | "mafa";

const ACCOUNT_MAP: Record<
  Brand,
  { account: HookAccount; assistantId: string }
> = {
  asfa: {
    account: "@AstrologiaFamiliar",
    assistantId: env.OPENAI_ASSISTANT_ID,
  },
  mafa: {
    account: "@ManualFamiliar",
    assistantId: env.OPENAI_MAFA_ASSISTANT_ID,
  },
};

/**
 * Replicates the Make.com "AUTOCONTENT - Idea → Contenido" scenario for one brand.
 *
 * Flow:
 *   1. Look for an approved hook for the brand's account.
 *   2a. IF no hook found ("SIN Hook" branch):
 *         → Ask OpenAI to generate 10 new hooks.
 *         → Bulk-insert them in the DB (alternating T1/T2).
 *   2b. IF hook found ("con Hook" branches, filtered by template):
 *         → Generate content via OpenAI (T1 or T2 prompt).
 *         → Save the content_item in the DB.
 *         → Mark the hook as processed.
 */
export async function generateContent(brand: Brand): Promise<void> {
  const { account, assistantId } = ACCOUNT_MAP[brand];

  logger.info({ brand, account }, "[generator] Starting generation cycle...");

  const hook = await findApprovedHook(account);

  // ----- Branch: SIN Hook -----
  if (!hook) {
    logger.info(
      { account },
      "[generator] No approved hooks found. Generating new ideas...",
    );

    const ideas = await generateHooks(assistantId);
    await bulkInsertHooks(ideas, account, brand);

    logger.info(
      { count: ideas.length },
      "[generator] New hooks saved. Cycle complete.",
    );
    return;
  }

  logger.info(
    { hookId: hook.id, template: hook.template, text: hook.text.slice(0, 80) },
    "[generator] Found approved hook. Generating content...",
  );

  // ----- Branch: con Hook — T1 -----
  if (hook.template.endsWith("-t1")) {
    const content = await generateContentT1(hook.text, assistantId);

    await createContentItem({
      hookId: hook.id,
      template: hook.template,
      text1Hook: content.text1Hook,
      text2Problem: content.text2Problem,
      text3Solution: content.text3Solution,
      text4Action: content.text4Action,
      caption: content.caption,
    });
  }

  // ----- Branch: con Hook — T2 -----
  if (hook.template.endsWith("-t2")) {
    const content = await generateContentT2(hook.text, assistantId);

    await createContentItem({
      hookId: hook.id,
      template: hook.template,
      text1Hook: content.text1Hook,
      text2Message: content.text2Message,
      caption: content.caption,
    });
  }

  await markHookProcessed(hook.id);

  logger.info(
    { hookId: hook.id, template: hook.template },
    "[generator] Content generated and hook marked as processed. Cycle complete.",
  );
}
