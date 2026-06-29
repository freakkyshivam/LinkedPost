
import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import {
  keys,
 
  posts_v2,
  user_persona,
 
  writing_style,
} from "../../../../db/index.js";
import { and, eq, isNull } from "drizzle-orm";
import { buildPrompt } from "../../service/prompt.service.js";
import { userInsights } from "../../../../db/schema/user_insights.schema.js";
import {
 
  generateContentV2,
} from "../../../automation/service/ai/content-generation.service.js";
 
// generate post and  save into draft
export const generatePost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [[persona], [insights], [style], [key]] = await Promise.all([
    db.select().from(user_persona).where(eq(user_persona.user_id, user_id)),
    db.select().from(userInsights).where(eq(userInsights.user_id, user_id)),
    db.select().from(writing_style).where(eq(writing_style.user_id, user_id)),
    db.select().from(keys).where(eq(keys.user_id, user_id)),
  ]);

  if (!persona) {
    return res.status(400).json({
      success: false,
      msg: "User persona not found.",
    });
  }

  if (!style) {
    return res.status(400).json({
      success: false,
      msg: "Writing style not found.",
    });
  }

  if (!key) {
    return res.status(400).json({
      success: false,
      msg: "AI key not configured.",
    });
  }

  const prompt = buildPrompt(
    persona.role,
    persona.focus,
    persona.goal,
    insights
      ? {
          post_summary: insights.post_summary ?? "",
          preferred_tone: insights.preferred_tone ?? "",

          topics_covered: insights.topics_covered ?? [],

          writing_patterns: insights.writing_patterns ?? {
            average_sentence_length: 15,
            average_paragraphs: 4,
            starts_with_question: false,
            ends_with_cta: true,
            common_hooks: [],
            frequently_used_words: [],
          },

          engagement_pattern: insights.engagement_pattern ?? {
            best_post_length: "medium",
            best_post_structure: "educational",
            best_post_time: "",
            avg_engagement_rate: 0,
          },
        }
      : null,
    {
      tone: style.tone,
      language: style.post_language!,
      post_length: style?.post_length!,
      hashtag_enabled: style?.hashtag_enabled!,
      emoji_enabled: style?.emoji_enabled!,
    },
  );

  const generated_content = await generateContentV2(
    prompt,
    key.ai_key_provider,
    key.ai_api_key,
    user_id,
  );

  const [savedPost] = await db
    .insert(posts_v2)
    .values({
      user_id,
      generated_content,
    })
    .returning();

  return res.status(201).json({
    success: true,
    post_id: savedPost?.id,
    generated_content,
  });
};