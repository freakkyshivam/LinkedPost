import { userInsights } from "../../../../db/index.js";

export const buildInsightsPrompt = (
    currentPost: {
        generated_content: string;
        edited_content: string | null;
        published_content: string;
    },
    existingInsights: typeof userInsights.$inferSelect | null
) => {
    return `
You are analyzing LinkedIn posts to build a user's writing profile.

${existingInsights ? `
Existing insights:
- Summary: ${existingInsights.post_summary}
- Preferred tone: ${existingInsights.preferred_tone}
- Topics covered: ${existingInsights.topics_covered}
- Writing patterns: ${existingInsights.writing_patterns}
- Engagement pattern: ${existingInsights.engagement_pattern}
` : 'No previous insights — this is the first post.'}

Current post data:
- AI Generated: ${currentPost.generated_content}
- User Edited: ${currentPost.edited_content ?? 'No edits made'}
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
`
}