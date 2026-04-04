export const prompt = (topic: string, day_number: Number, series_name: string, user_level: string, audience: string) => {
  return `Write a short LinkedIn post about: ${topic}
Series: ${series_name}, Day ${day_number}
Audience: ${audience}

Rules:
- Max 150 words
- Strong hook first line
- 1-2 key insights
- End with a question
- 3 hashtags`
}