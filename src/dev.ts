import logger from "./modules/shared/logger.ts";
import { DevPipelineService } from "./modules/automation/dev-pipeline.service.ts";

const bootstrap = async () => {
  const templateArg = (process.argv[2] || "asfa-t1").replace(/^--/, "");

  const validTemplates = new Set(["asfa-t1", "asfa-t2", "mafa-t1", "mafa-t2"]);

  if (!validTemplates.has(templateArg)) {
    logger.error({ templateArg }, "Invalid template ID provided.");
    process.exit(1);
  }

  const pipeline = new DevPipelineService({ templateId: templateArg });

  await pipeline.execute();
};

bootstrap().catch((err) => {
  logger.fatal({ err }, "Fatal error during dev bootstrap");
  process.exit(1);
});
