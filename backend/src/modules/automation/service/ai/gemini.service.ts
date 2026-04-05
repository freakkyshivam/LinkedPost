import { GoogleGenAI } from '@google/genai'

export const generateWithGemini = async (
  prompt: string,
  apiKey: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey })
 
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-lite',   
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      maxOutputTokens: 300,           
      temperature: 0.7,
    }
  })
 
  const text = response.text
  if (!text) throw new Error('Gemini returned empty content')
  return text
}