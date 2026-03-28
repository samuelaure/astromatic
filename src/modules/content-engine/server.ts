import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import dotenv from "dotenv";
import logger from "../shared/logger.ts";
import { generateContent, type Brand } from "./generator.service.ts";

dotenv.config();

const API_SECRET = process.env["API_SECRET"] ?? "";
const PORT = process.env["CONTENT_ENGINE_PORT"] ?? "3100";

if (!API_SECRET) {
  logger.error("API_SECRET is not set. Content-engine cannot start securely.");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
const app = express();
app.use(express.json());

// ---------------------------------------------------------------------------
// Auth middleware
// ---------------------------------------------------------------------------
function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"] ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  if (token !== API_SECRET) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

/** Health check — used by Docker healthcheck and monitoring */
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", service: "content-engine" });
});

/**
 * POST /api/generate
 *
 * Body: { "brand": "asfa" | "mafa" }
 * Headers: Authorization: Bearer <API_SECRET>
 *
 * Runs one full generation cycle for the given brand.
 * Replaces a manual execution of the Make.com scenario.
 */
app.post(
  "/api/generate",
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    const { brand } = req.body as { brand?: string };

    if (brand !== "asfa" && brand !== "mafa") {
      res.status(400).json({
        error: "Invalid brand. Must be 'asfa' or 'mafa'.",
      });
      return;
    }

    try {
      logger.info({ brand }, "[server] Generation request received.");
      await generateContent(brand as Brand);
      res.json({ ok: true, brand });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error({ err, brand }, "[server] Generation cycle failed.");
      res.status(500).json({ error: message });
    }
  },
);

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
app.listen(PORT, () => {
  logger.info(`[content-engine] Server listening on port ${PORT}`);
});

export default app;
