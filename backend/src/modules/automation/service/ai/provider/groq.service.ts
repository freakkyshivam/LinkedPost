import Groq from 'groq-sdk'

export const generateWithGroq = async (
  prompt: string,
  apiKey: string
): Promise<string> => {
  const groq = new Groq({ apiKey })
 
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',   
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 300,                    
    temperature: 0.7,
  })
 
  const text = response.choices[0]?.message?.content
  if (!text) throw new Error('Groq returned empty content')
  return text
}