 
 import OpenAI from "openai";
 import logger from "../../../../../shared/pino/logger.js";

export const generateWithOpenAI = async (
  prompt: string,
  apiKey: string
): Promise<string> => {
  const openai = new OpenAI({ apiKey })

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 300,
      temperature: 0.7,
    })

    const text = response.choices[0]?.message?.content
    if (!text) {
      logger.warn({ module: 'automation', provider: 'openai' }, 'openai returned empty content')
      throw new Error('OpenAI returned empty content')
    }
    logger.info({ module: 'automation', provider: 'openai' }, 'openai content generated')
    return text
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error))
    logger.error({ module: 'automation', provider: 'openai', err: err.message, stack: err.stack }, 'openai generation failed')
    throw error
  }
}

 
 