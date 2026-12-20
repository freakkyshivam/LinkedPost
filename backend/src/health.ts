import type { Request, Response } from "express";
import db from "./db/db.js";
import redis from "./config/redis.js";
import { sql } from "drizzle-orm";
import logger from "./shared/logger/logger.js";

export const healthCheck = async (req: Request, res: Response) => {
  const checks: Record<string, "ok" | "failed"> = {
    server: "ok",
  };

  let overallStatus = 200;

  // DB check
  try {
    await db.execute(sql`SELECT 1`);
    checks.database = "ok";
  } catch (err: any) {
    checks.database = "failed";
    overallStatus = 503;
    logger.error({ module: "health", component: "database", err: err.message }, "health check: database unreachable");
  }

  // Redis check
  try {
    await redis.ping();
    checks.redis = "ok";
  } catch (err: any) {
    checks.redis = "failed";
    overallStatus = 503;
    logger.error({ module: "health", component: "redis", err: err.message }, "health check: redis unreachable");
  }

  res.status(overallStatus).json({
    status: overallStatus === 200 ? "healthy" : "degraded",
    checks,
    timestamp: new Date().toISOString(),
  });
};