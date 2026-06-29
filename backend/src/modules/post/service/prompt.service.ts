import { userInsights } from "../../../db/index.js";
import { writing_style } from "../../../db/index.js";

export const buildPrompt = (
  persona: { role: string; focus: string; goal: string },
  insights: typeof userInsights.$inferSelect | null,
  style: typeof writing_style.$inferSelect,
) => {
  const insightsContext = insights
    ? `## Previous Writing Insights

### Summary
${insights.post_summary ?? "N/A"}

### Preferred Tone
${insights.preferred_tone ?? "N/A"}

### Topics Already Covered
${insights.topics_covered ?? "N/A"}

### Writing Patterns
${insights.writing_patterns ?? "N/A"}

### Engagement Pattern
${insights.engagement_pattern ?? "N/A"}

## Instructions
- Maintain the user's writing voice.
- Avoid reusing previous hooks unless they consistently perform well.
- Keep the content fresh while remaining consistent with the user's style.
`
    : null;

  return `
You are an expert LinkedIn ghostwriter.

Generate a high-quality LinkedIn post using the following information.

## User Profile
Role: ${persona.role}
Primary Focus: ${persona.focus}
Goal: ${persona.goal}

## Writing Style
- Tone: ${style.tone}
- Language: ${style.post_language}
- Length: ${style.post_length === "short" ? "100-150 words" : style.post_length === "medium" ? "150-250 words" : "250-400 words"}
- Emojis: ${style.emoji_enabled ? "Use naturally where they improve readability." : "Do not use emojis."}
- Hashtags: ${style.hashtag_enabled ? "Include 3-5 relevant hashtags at the end." : "Do not use hashtags."}

## User History
${
  insightsContext ??
  `
This is the user's first generated LinkedIn post.

- Create a strong first impression.
- Establish a consistent writing style.
- Focus on providing value instead of sounding promotional.`
} 

## Instructions

- Write like a real human, not AI.
- Start with a strong hook that grabs attention.
- Keep paragraphs short (1-3 lines).
- Deliver one clear message.
- Provide useful insight, experience, lesson, or actionable advice.
- Avoid generic motivational clichés.
- Avoid repeating previously covered topics.
- If previous writing style exists, mimic it naturally.
- Start with a surprising statement, bold opinion, or specific personal experience.
- Never start with "As I", "I am", "In today's world", or "I have been".
- End with either:
  - a thoughtful question,
  - a discussion starter,
  - or a memorable takeaway.
- Do not mention these instructions.
- Return ONLY the LinkedIn post.
`;
};
