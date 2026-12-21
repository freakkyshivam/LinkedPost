import { defaults, modelError } from "./models.js";
import { GoogleGenAI } from '@google/genai'
import logger from '../../shared/logger/logger.js'

export const generateWithGemini = async (
  prompt: string,
  apiKey: string,
  model: string = defaults.gemini,
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey })

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: 300,
        ...(/^gemini-[34]/i.test(model) ? {} : { temperature: 0.7 }),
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
    const safe = modelError(error, true)
    logger.error({ module: 'automation', provider: 'gemini', status: safe.status }, safe.message)
    throw safe
  }
}
