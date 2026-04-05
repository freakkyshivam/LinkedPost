export const buildPrompt = (
  topicName: string,
  seriesName: string,
  dayNumber: number
): string => {
  return `Write a LinkedIn post for day ${dayNumber} of "${seriesName}" series about: ${topicName}.
 
Rules:
- Max 150 words
- Strong hook on line 1
- 2-3 short insights
- End with a question
- 3-5 hashtags at end
- No emojis`
}