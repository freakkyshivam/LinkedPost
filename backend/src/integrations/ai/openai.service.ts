import { defaults, modelError } from "./models.js";
import OpenAI from "openai";
 import logger from "../../shared/logger/logger.js";

export const generateWithOpenAI = async (
  prompt: string,
  apiKey: string,
  model: string = defaults.openai,
): Promise<string> => {
  const openai = new OpenAI({ apiKey })

  try {
    const response = await openai.chat.completions.create({
      model,
      messages: [{ role: 'user', content: prompt }],
      ...(/^(?:ft:)?(?:o\d|gpt-5)/i.test(model)
        ? { max_completion_tokens: 300 }
        : { max_tokens: 300, temperature: 0.7 }),
    })

    const text = response.choices[0]?.message?.content
    if (!text) {
      logger.warn({ module: 'automation', provider: 'openai' }, 'openai returned empty content')
      throw new Error('OpenAI returned empty content')
    }
    logger.info({ module: 'automation', provider: 'openai' }, 'openai content generated')
    return text
  } catch (error) {
    const safe = modelError(error, true)
    logger.error({ module: 'automation', provider: 'openai', status: safe.status }, safe.message)
    throw safe
  }
}
