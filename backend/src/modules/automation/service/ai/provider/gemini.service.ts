import { GoogleGenAI } from '@google/genai'
import logger from '../../../../../shared/pino/logger.js'

export const generateWithGemini = async (
  prompt: string,
  apiKey: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey })

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-lite',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: 300,
        temperature: 0.7,
      }
    })

    const text = response.text
    if (!text) {
      logger.warn({ module: 'automation', provider: 'gemini' }, 'gemini returned empty content')
      throw new Error('Gemini returned empty content')
    }
    logger.info({ module: 'automation', provider: 'gemini' }, 'gemini content generated')
    return text
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error))
    logger.error({ module: 'automation', provider: 'gemini', err: err.message, stack: err.stack }, 'gemini generation failed')
    throw error
  }
}