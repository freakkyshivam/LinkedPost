import * as Sentry from "@sentry/node";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import "./config/sentry.js";
import "dotenv/config";
import cors from "cors";
import authRouterV1 from "./modules/auth/routes/v1/auth.route.js";
import session from "express-session";
import cookieParser from "cookie-parser";
import userRouter from "./modules/user/routes/v1/user.routes.js";
import schedularRouter from "./modules/automation/routes/v1/automation.routes.js";
import { env } from "./config/env.js";

import "./config/redis.js";
import "./modules/automation/queue/v1/worker.js";
import { startSchedular } from "./modules/automation/schedular/v1/schedular_crone.service.js";
import "./modules/notifications/queue/v1/worker.js";

import "./modules/automation/queue/v2/draft/draft.worker.js";
import "./modules/notifications/queue/v2/worker.js";
import "./modules/automation/queue/v2/auto-publish/auto.publish.worker.js";

import authRouterV2 from "./modules/auth/routes/v2/auth.routes.js";
import userRouterV2 from "./modules/user/routes/v2/user.routes.js";
import postRouter from "./modules/post/routes/v2/post.routes.js";

import { startDraftGenerationCron } from "./modules/automation/schedular/v2/draft_generation_cron.js";
import { startAutoPublishCron } from "./modules/automation/schedular/v2/auto_publish_cron.js";
import { startScheduledPublishCron } from "./modules/automation/schedular/v2/scheduled_publish_cron.js";
import { startTokenExpiryCheckCron } from "./modules/notifications/controller/v1/token_expire_mail.controller.js";

// logging import
import logger from "./shared/pino/logger.js";
import { pinoHttp } from "pino-http";
import { randomUUID } from "crypto";

import { healthCheck } from "./health.js";

const app = express();

// ======================================================================
// #  Middlewares

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:5175",
      env.CLIENT_URL,
    ],
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.urlencoded());
app.use(express.json());

app.use(cookieParser());

app.set("trust proxy", 1);

app.use(
  session({
    secret: env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  }),
);

// pino logging middleware
app.use(
  pinoHttp({
    logger,
    genReqId: (req: Request) =>
      (req.headers["x-request-id"] as string) || randomUUID(),
    redact: {
      paths: [
        "req.headers.cookie",
        "req.headers.authorization",
        'res.headers["set-cookie"]',
        "req.query.code",
        "req.query.state",
        "req.query.scope",
      ],
      censor: "[REDACTED]",
    },
  }),
);
// ===============================================================================

// v1 api endpoint
app.use("/api/v1/auth", authRouterV1);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/automation", schedularRouter);

// v2 api endpoint
app.use("/api/v2/auth", authRouterV2);
app.use("/api/v2/user", userRouterV2);
app.use("/api/v2/posts", postRouter);

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.get("/health", healthCheck);

app.get("/debug/sentry", () => {
  throw new Error("Sentry test error");
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  Sentry.withScope((scope) => {
    scope.setTag("requestId", String(req.id));

    scope.setContext("request", {
      method: req.method,
      url: req.originalUrl,
    });

    Sentry.captureException(err);
  });

  logger.error(
    {
      err,
      reqId: req.id,
    },
    "Unhandled request error",
  );

  res.status(500).json({
    message: "Internal server error",
  });
});

// app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
//   console.error('─────────────────────────────────')
//   console.error('🔴 Error:', err.message)
//   console.error('📍 Route:', req.method, req.originalUrl)
//   console.error('📦 Body:', req.body)
//   console.error('🔑 User:', (req as any).user?.id ?? 'unauthenticated')
//   console.error('📚 Stack:', err.stack)
//   console.error('─────────────────────────────────')

//   return res.status(500).json({
//     success: false,
//     msg: err.message ?? 'Internal server error',
//   })
// })

// =======================================================\
//  Crone wrokers
//========================================================

//v1
startSchedular();
startTokenExpiryCheckCron();

//v2
startDraftGenerationCron();
startAutoPublishCron();
startScheduledPublishCron();

export default app;
