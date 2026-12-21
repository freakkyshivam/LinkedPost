import { defaults, modelError } from "./models.js";
import Anthropic from "@anthropic-ai/sdk";
 import logger from "../../shared/logger/logger.js";

export const generateWithClaude = async (
  prompt: string,
  apiKey: string,
  model: string = defaults.claude,
): Promise<string> => {
  const anthropic = new Anthropic({ apiKey })

  try {
    const response = await anthropic.messages.create({
      model,
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    })

    const block = response.content[0]
    if (!block || block.type !== 'text') {
      logger.warn({ module: 'automation', provider: 'claude' }, 'claude returned empty content')
      throw new Error('Claude returned empty content')
    }
    logger.info({ module: 'automation', provider: 'claude' }, 'claude content generated')
    return block.text
  } catch (error) {
    const safe = modelError(error, true)
    logger.error({ module: 'automation', provider: 'claude', status: safe.status }, safe.message)
    throw safe
  }
}
