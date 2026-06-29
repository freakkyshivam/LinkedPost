 
 import OpenAI from "openai";

export const generateWithOpenAI = async (
  prompt: string,
  apiKey: string
): Promise<string> => {
  const openai = new OpenAI({ apiKey })
 
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',             
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 300,                  
    temperature: 0.7,
  })
 
  const text = response.choices[0]?.message?.content
  if (!text) throw new Error('OpenAI returned empty content')
  return text
}

 
 