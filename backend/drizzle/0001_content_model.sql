-- Align clean installs with the scheduled status already used by V2.
ALTER TYPE "public"."post_status_enum" ADD VALUE IF NOT EXISTS 'scheduled' BEFORE 'published';--> statement-breakpoint
ALTER TABLE "keys" ADD COLUMN IF NOT EXISTS "model_name" varchar(255);--> statement-breakpoint
UPDATE "keys"
SET "model_name" = CASE "ai_key_type"
  WHEN 'openai' THEN 'gpt-4o-mini'
  WHEN 'gemini' THEN 'gemini-2.0-flash-lite'
  WHEN 'claude' THEN 'claude-haiku-4-5-20251001'
  WHEN 'groq' THEN 'openai/gpt-oss-20b'
END
WHERE "model_name" IS NULL OR btrim("model_name") = '';
