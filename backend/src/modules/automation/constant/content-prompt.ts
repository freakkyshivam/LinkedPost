export const buildPrompt = (
  topicName: string,
  dayNumber: number,
   
  
): string => {
  return `Write a LinkedIn post about: ${topicName}.
Rules: Max 150 words, strong hook, 2-3 insights, end with question, 3-5 hashtags, no emojis`
}