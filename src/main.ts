import { env } from "./modules/shared/config.ts";
import logger from "./modules/shared/logger.ts";
import { PipelineService } from "./modules/automation/pipeline.service.ts";

const bootstrap = async () => {
  const templateArg = (process.argv[2] || "asfa-t1").replace(/^--/, "");

  const validTemplates = new Set(["asfa-t1", "asfa-t2", "mafa-t1", "mafa-t2"]);

  if (!validTemplates.has(templateArg)) {
    logger.error({ templateArg }, "Invalid template ID provided.");
    process.exit(1);
  }

  // env is validated on import — DATABASE_URL and all required vars are present
  void env;

  const pipeline = new PipelineService({ templateId: templateArg });

  await pipeline.execute();
};

bootstrap().catch((err) => {
  logger.fatal({ err }, "Fatal error during bootstrap");
  process.exit(1);
});
