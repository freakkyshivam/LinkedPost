import { z } from "zod";

export const KeysValidators = z.object({
  aiProvider: z.enum(["gemini", "openai", "claude", "groq"]),
  aiApiKey: z.string().trim().min(1).max(4096).regex(/^[!-~]+$/, "Check the API key format.").optional(),
  modelName: z.string().trim().min(1).max(255)
    .regex(/^[\w-][\w.:-]*(?:\/[\w-][\w.:-]*)*$/, "Enter a model ID, not a URL.").optional(),
});

export type KeyInput = z.infer<typeof KeysValidators>;
