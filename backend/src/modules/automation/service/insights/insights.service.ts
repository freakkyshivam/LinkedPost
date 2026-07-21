import { eq } from "drizzle-orm";
import db from "../../../../db/db.js";
import { userInsights } from "../../../../db/index.js";
import { GoogleGenAI } from "@google/genai";
import { env } from "../../../../config/env.js";
import logger from "../../../../shared/pino/logger.js";

// build prompts
export const buildInsightsPrompt = (
  currentPost: {
    generated_content: string;
    edited_content: string | null;
    published_content: string;
  },
  existingInsights: typeof userInsights.$inferSelect | null,
) => {
  return `
You are analyzing LinkedIn posts to build a user's writing profile.

${existingInsights ? `
EXISTING INSIGHTS (preserve and update these, do not discard):
- Summary: ${existingInsights.post_summary}
- Preferred tone: ${existingInsights.preferred_tone}
- Topics covered: ${existingInsights.topics_covered}
- Writing patterns: ${existingInsights.writing_patterns}
- Engagement pattern: ${existingInsights.engagement_pattern}

IMPORTANT: Keep all existing information and ADD new observations from the current post.
` : "No previous insights — this is the first post. Build from scratch."}

Current post data:
- AI Generated: ${currentPost.generated_content}
- User Edited: ${currentPost.edited_content ?? "No edits made"}
- Final Published: ${currentPost.published_content}

Instructions:
- If existing insights exist, MERGE new observations with old ones
- topics_covered should be a cumulative list — add new topics, keep old ones
- post_summary should reflect ALL posts analyzed so far
- writing_patterns and engagement_pattern should be updated based on patterns across all posts

Return ONLY valid JSON. No markdown, no backticks, no explanation.:
{
  "post_summary": "...",
  "preferred_tone": "...",
  "topics_covered": "...",
  "writing_patterns": "...",
  "engagement_pattern": "..."
}
`;
};

// generate insights
export const generateInsights = async (
  currentPost: {
    generated_content: string;
    edited_content: string | null;
    published_content: string;
  },
  existingInsights: typeof userInsights.$inferSelect | null,
  user_id : string
) => {
  const prompt = buildInsightsPrompt(currentPost, existingInsights);

  const ai = new GoogleGenAI({
    apiKey: env.GEMINI_AI_API_KEY
  });

 const response = await ai.models.generateContent({
   model: "gemini-3.5-flash",
    contents: prompt,
    config: {
        responseMimeType: "application/json"
    }
});


const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
if (!text) {
    logger.error({ module: "automation", service: "insights", userId : user_id}, "empty response from Gemini");
    throw new Error("Empty response from Gemini");
  }

const cleaned = text
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim();

 try {
    const insights = JSON.parse(cleaned);
    return insights;
  } catch (err: any) {
    logger.error(
      { module: "automation", service: "insights", userId : user_id, rawResponse: cleaned, err: err.message },
      "failed to parse insights JSON from Gemini"
    );
    throw err;
  }
};


export const saveUserInsights = async (user_id: string, postData: {
    generated_content: string;
    edited_content: string | null;
    published_content: string;
}) => {
    const [existing] = await db.select()
        .from(userInsights)
        .where(eq(userInsights.user_id, user_id));

    const insights = await generateInsights(postData, existing ?? null, user_id);

    if(existing) {
        await db.update(userInsights).set({
            ...insights,
            updated_at: new Date()
        }).where(eq(userInsights.user_id, user_id));
        logger.info({ module: "automation", service: "insights", userId: user_id }, "user insights updated");
    } else {
        await db.insert(userInsights).values({
            user_id,
            ...insights
        });
         logger.info({ module: "automation", service: "insights", userId: user_id }, "user insights created");
    }
}