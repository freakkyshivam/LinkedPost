import z from "zod";

export const writingStyleValidator = z.object({
  tone: z.enum([
    "Professional",
    "Casual",
    "Technical",
    "Storytelling",
    "Motivational",
    "Other",
  ]).optional(),

  post_length: z.enum(["short", "medium", "long"]).optional(),

  post_language: z.enum(["English", "Hinglish"]).optional(),

  hashtag_enabled: z.boolean().optional(),
  emoji_enabled: z.boolean().optional(),
});
