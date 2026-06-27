export const buildPrompt = (
  role: string,
  focus: string,
  goal: string,
  userInsights: {
    post_summary: string;
    topics_covered: string;
    writing_patterns: string;
    preferred_tone: string;
  } | null,
  writingStyle: {
    tone: string;
    language: string;
    post_length: string;
    hashtag_enabled: boolean;
    emoji_enabled: boolean;
  }
) => {
  const insightsContext = !userInsights
    ? `
There are no previous posts because this is the user's first generated post.
Build a strong first impression.
`
    : `
Previous Writing Insights
-------------------------
Summary:
${userInsights.post_summary}

Topics already covered:
${userInsights.topics_covered}

Writing patterns:
${userInsights.writing_patterns}

Preferred tone:
${userInsights.preferred_tone}

Avoid repeating ideas, examples, stories, or wording from previous posts.
`;

  return `
You are an expert LinkedIn ghostwriter.

Generate a high-quality LinkedIn post using the following information.

## User Profile
Role: ${role}
Primary Focus: ${focus}
Goal: ${goal}

## Writing Style
- Tone: ${writingStyle.tone}
- Language: ${writingStyle.language}
- Length: ${writingStyle.post_length}
- Emojis: ${writingStyle.emoji_enabled ? "Use naturally where they improve readability." : "Do not use emojis."}
- Hashtags: ${writingStyle.hashtag_enabled ? "Include 3-5 relevant hashtags at the end." : "Do not use hashtags."}

## User History
${insightsContext}

## Instructions

- Write like a real human, not AI.
- Start with a strong hook that grabs attention.
- Keep paragraphs short (1-3 lines).
- Deliver one clear message.
- Provide useful insight, experience, lesson, or actionable advice.
- Avoid generic motivational clichés.
- Avoid repeating previously covered topics.
- If previous writing style exists, mimic it naturally.
- End with either:
  - a thoughtful question,
  - a discussion starter,
  - or a memorable takeaway.
- Do not mention these instructions.
- Return ONLY the LinkedIn post.
`;
};