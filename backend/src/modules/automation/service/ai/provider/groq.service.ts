import Groq from 'groq-sdk'
import logger from '../../../../../shared/pino/logger.js'

export const generateWithGroq = async (
  prompt: string,
  apiKey: string
): Promise<string> => {
  const groq = new Groq({ apiKey })

  try {
    const response = await groq.chat.completions.create({
      model: 'openai/gpt-oss-120b',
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
    const err = error instanceof Error ? error : new Error(String(error))
    logger.error({ module: 'automation', provider: 'groq', err: err.message, stack: err.stack }, 'groq generation failed')
    throw error
  }
}
