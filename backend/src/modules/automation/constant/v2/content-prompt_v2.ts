interface UserInsights {
  post_summary: string;
  preferred_tone: string;

  topics_covered: string[];

  engagement_pattern: {
    best_post_length: string;
    best_post_structure: string;
    best_post_time: string;
    avg_engagement_rate: number;
  };

  writing_patterns: {
    average_sentence_length: number;
    average_paragraphs: number;
    starts_with_question: boolean;
    ends_with_cta: boolean;
    common_hooks: string[];
    frequently_used_words: string[];
  };
}


export const buildPrompt = (
  role: string,
  focus: string,
  goal: string,
  userInsights: UserInsights| null,
  writingStyle: {
    tone: string;
    language: string;
    post_length: string;
    hashtag_enabled: boolean;
    emoji_enabled: boolean;
  }
) => {
 const insightsContext = userInsights &&
`## Previous Writing Insights

### Summary
${userInsights.post_summary}

### Preferred Tone
${userInsights.preferred_tone}

### Topics Already Covered
${userInsights.topics_covered.join(", ")}

### Writing Style Analysis
- Average sentence length: ${userInsights.writing_patterns.average_sentence_length} words
- Average paragraphs: ${userInsights.writing_patterns.average_paragraphs}
- Starts with a question: ${userInsights.writing_patterns.starts_with_question ? "Yes" : "No"}
- Ends with a CTA: ${userInsights.writing_patterns.ends_with_cta ? "Yes" : "No"}
- Common hooks: ${userInsights.writing_patterns.common_hooks.join(", ")}
- Frequently used words: ${userInsights.writing_patterns.frequently_used_words.join(", ")}

### Engagement Insights
- Best performing post length: ${userInsights.engagement_pattern.best_post_length}
- Best performing structure: ${userInsights.engagement_pattern.best_post_structure}
- Best posting time: ${userInsights.engagement_pattern.best_post_time}
- Average engagement rate: ${userInsights.engagement_pattern.avg_engagement_rate}%

## Instructions

- Maintain the user's writing voice.
- Avoid reusing previous hooks unless they consistently perform well.
- Follow the engagement insights naturally.
- Keep the content fresh while remaining consistent with the user's style.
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
${insightsContext ??  `
This is the user's first generated LinkedIn post.

- Create a strong first impression.
- Establish a consistent writing style.
- Focus on providing value instead of sounding promotional.`} 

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