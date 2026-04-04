import { GoogleGenAI } from '@google/genai'

export default async function generateContentUsingGemini(
  prompt: string,
  key: string
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: key })
// const models = await ai.models.list()
// for await (const model of models) {
//   console.log(model.name)
// }
  const response = await ai.models.generateContentStream({
    model: 'gemini-2.0-flash-lite',  
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ],
  })

  const chunks: string[] = []

  for await (const chunk of response) {
    if (chunk.text) chunks.push(chunk.text)   
  }

  const result = chunks.join('')   

  if (!result) throw new Error('Gemini returned empty content')

  return result
}