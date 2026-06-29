export const buildPrompt = (
  topicName: string,
  dayNumber: number
): string => {
  return `
Create a LinkedIn post for Topic: ${topicName} of a public learning challenge.



Audience:
Software engineers, backend developers, founders, and recruiters.

Requirements:
- Maximum 150 words
- First line must create curiosity
- Explain one real-world use case
- Mention one common mistake
- Share one key takeaway
- Natural and authentic tone
- No emojis
- No clickbait
- End with a question
- Add exactly 4 relevant hashtags

Avoid:
- "Today I learned..."
- "Here are 3 things..."
- Generic motivational advice
- Excessive bullet points

At the end, append this badge exactly:

---
Created, scheduled, and published with LinkedPost.
https://linkedpost-gamma.vercel.app/
---

Output only the final LinkedIn post.
`;
};