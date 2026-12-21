import { defaults, modelError } from "./models.js";
import Groq from 'groq-sdk'
import logger from '../../shared/logger/logger.js'

export const generateWithGroq = async (
  prompt: string,
  apiKey: string,
  model: string = defaults.groq,
): Promise<string> => {
  const groq = new Groq({ apiKey })

  try {
    const response = await groq.chat.completions.create({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 300,
      temperature: 0.7,
    })

    const text = response.choices[0]?.message?.content
    if (!text) {
      logger.warn({ module: 'automation', provider: 'groq' }, 'groq returned empty content')
      throw new Error('Groq returned empty content')
    }
    logger.info({ module: 'automation', provider: 'groq' }, 'groq content generated')
    return text
  } catch (error) {
    const safe = modelError(error, true)
    logger.error({ module: 'automation', provider: 'groq', status: safe.status }, safe.message)
    throw safe
  }
}
