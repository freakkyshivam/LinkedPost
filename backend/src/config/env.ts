// src/config/env.ts
import { z } from "zod";

const envSchema = z.object({
 
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),

 
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
 
  SCALEKIT_ENV_URL: z.string().url(),
  SCALEKIT_CLIENT_ID: z.string().min(1),
  SCALEKIT_CLIENT_SECRET: z.string().min(1),
 
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().default("7d"),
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