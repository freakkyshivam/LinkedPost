 import { z } from "zod";
 import 'dotenv/config'

const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
  SERVER_URL: z.string().url(),
  CLIENT_URL: z.string().url(),

  // Database
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
   REDIS_URL: z.string().url(),
  // Session
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),

  // JWT
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_SECRET_EXPIRY: z.string().default("10min"),
  JWT_REFRESH_SECRET_EXPIRY: z.string().default("30d"),

  // Google OAuth
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_REDIRECT_URI: z.string().url(),

  // LinkedIn OAuth
  LINKEDIN_CLIENT_ID: z.string().min(1, "Linkedin client id is required"),
  LINKEDIN_CLIENT_SECRET: z.string().min(1, "Linkedin client secret is required"),
  LINKEDIN_REDIRECT_URI: z.string().url(),
  LINKEDIN_CONNECT_REDIRECT_URI : z.string().url(),

  SMTP_USER: z.string().min(1, "SMTP user is required"),
  SMTP_PASS: z.string().min(1, "SMTP pasword is required"),
  SENDER_EMAIL : z.email(),
  ENCRYPTION_SECRET: z.string().min(32, "ENCRYPTION_SECRET must be at least 32 characters"),

  GEMINI_AI_API_KEY : z.string().min(1, "GEMINI API KEY is required"),

  SENTRY_DSN : z.string().url()
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

export const isDev  = env.NODE_ENV === "development";
export const isProd = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";