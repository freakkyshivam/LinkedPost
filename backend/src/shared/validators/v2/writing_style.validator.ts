import z from "zod";

export const writingStyleValidator = z.object({
  tone: z.enum([
    "Professional",
    "Casual",
    "Technical",
    "Storytelling",
    "Motivational",
    "Other",
  ]),

  post_length: z.enum(["short", "medium", "long"]),

  post_language: z.enum(["English", "Hinglish"]),

  hashtag_enabled: z.boolean(),
  emoji_enabled: z.boolean(),
});
