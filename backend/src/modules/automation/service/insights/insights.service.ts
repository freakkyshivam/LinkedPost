import { eq } from "drizzle-orm";
import db from "../../../../db/db.js";
import { userInsights } from "../../../../db/index.js";
import { GoogleGenAI } from "@google/genai";
import { env } from "../../../../config/env.js";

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

${
  existingInsights
    ? `
Existing insights:
- Summary: ${existingInsights.post_summary}
- Preferred tone: ${existingInsights.preferred_tone}
- Topics covered: ${existingInsights.topics_covered}
- Writing patterns: ${existingInsights.writing_patterns}
- Engagement pattern: ${existingInsights.engagement_pattern}
`
    : "No previous insights — this is the first post."
}

Current post data:
- AI Generated: ${currentPost.generated_content}
- User Edited: ${currentPost.edited_content ?? "No edits made"}
- Final Published: ${currentPost.published_content}

Analyze how much the user edited the AI content. Update insights accordingly.
Return ONLY valid JSON:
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
) => {
  const prompt = buildInsightsPrompt(currentPost, existingInsights);

  const ai = new GoogleGenAI({
    apiKey: env.GEMINI_AI_API_KEY
  });

  const interaction = await ai.interactions.create({
    model: "gemini-3.5-flash",
    input: prompt,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          post_summary: { type: "string" },
          preferred_tone: { type: "string" },
          topics_covered: { type: "string" },
          writing_patterns: { type: "string" },
          engagement_pattern: { type: "string" },
        },
        required: [
          "post_summary",
          "preferred_tone",
          "topics_covered",
          "writing_patterns",
          "engagement_pattern",
        ],
      },
    },
  });

  const text = (interaction as any).output_text;
  const insights = JSON.parse(text);
  return insights;
};


export const saveUserInsights = async (user_id: string, postData: {
    generated_content: string;
    edited_content: string | null;
    published_content: string;
}) => {
    const [existing] = await db.select()
        .from(userInsights)
        .where(eq(userInsights.user_id, user_id));

    const prompt = buildInsightsPrompt(postData, existing ?? null);
    const insights = await generateInsights(postData, existing ?? null);

    if(existing) {
        await db.update(userInsights).set({
            ...insights,
            updated_at: new Date()
        }).where(eq(userInsights.user_id, user_id));
    } else {
        await db.insert(userInsights).values({
            user_id,
            ...insights
        });
    }
}